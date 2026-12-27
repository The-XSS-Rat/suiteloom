"""HTTP interface of the lending desk, as a plain WSGI application."""

import json
from datetime import date
from typing import Callable
from urllib.parse import parse_qs

from lending.catalogue import search
from lending.loans import LendingDesk, LoanError, Member


def make_app(
    desk: LendingDesk,
    members: dict[str, Member],
    catalogue: list[dict[str, str]],
    clock: Callable[[], date] = date.today,
):
    def app(environ, start_response):
        status, body = respond(environ)
        start_response(status, [("Content-Type", "application/json")])
        return [json.dumps(body).encode()]

    def respond(environ):
        route = (environ["REQUEST_METHOD"], environ["PATH_INFO"].strip("/").split("/"))
        match route:
            case ("GET", ["books"]):
                words = parse_qs(environ.get("QUERY_STRING", "")).get("q", [""])[0]
                return "200 OK", search(catalogue, words)
            case ("POST", ["loans"]):
                return borrow(environ)
            case ("DELETE", ["loans", barcode]) if barcode in desk.loans:
                return "200 OK", {"fine": str(desk.give_back(barcode, clock()))}
            case _:
                return "404 Not Found", {"error": "not found"}

    def borrow(environ):
        size = int(environ.get("CONTENT_LENGTH") or 0)
        try:
            request = json.loads(environ["wsgi.input"].read(size))
            member = members[request["member"]]
            loan = desk.borrow(member, request["barcode"], request["kind"], clock())
        except (json.JSONDecodeError, KeyError):
            return "400 Bad Request", {"error": "member, barcode and kind are required"}
        except LoanError as error:
            return "409 Conflict", {"error": str(error)}
        return "201 Created", {"due": loan.due.isoformat()}

    return app
