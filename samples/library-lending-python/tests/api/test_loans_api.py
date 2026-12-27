import io
import json
from wsgiref.util import setup_testing_defaults

import pytest

from lending.api import make_app
from lending.loans import LendingDesk, Member


class Client:
    def __init__(self, today):
        self.members = {"amara": Member("Amara Fictional"), "teo": Member("Teo Invented", junior=True)}
        books = [{"title": "The Paper Lighthouse", "author": "Mila Notreal"}]
        self.app = make_app(LendingDesk(), self.members, books, clock=lambda: today)

    def call(self, method, path, body=None, query=""):
        data = b"" if body is None else json.dumps(body).encode()
        environ = {
            "REQUEST_METHOD": method, "PATH_INFO": path, "QUERY_STRING": query,
            "CONTENT_LENGTH": str(len(data)), "wsgi.input": io.BytesIO(data),
        }
        setup_testing_defaults(environ)
        statuses = []
        content = b"".join(self.app(environ, lambda status, headers: statuses.append(int(status[:3]))))
        return statuses[0], json.loads(content)

    def borrow(self, barcode, kind="book", member="amara"):
        return self.call("POST", "/loans", {"member": member, "barcode": barcode, "kind": kind})


@pytest.fixture
def client(today):
    return Client(today)


@pytest.mark.smoke
def test_post_loan_returns_due_date(client):
    assert client.borrow("BK-1") == (201, {"due": "2026-03-23"})


@pytest.mark.parametrize("kind, due", [("book", "2026-03-23"), ("dvd", "2026-03-09"), ("magazine", "2026-03-05")])
def test_due_date_per_kind(client, kind, due):
    assert client.borrow("X-1", kind)[1]["due"] == due


def test_loan_limit_for_adults(client):
    for number in range(10):
        client.borrow(f"BK-{number}")
    assert client.borrow("BK-10")[0] == 409


def test_loan_limit_for_juniors(client):
    for number in range(4):
        client.borrow(f"BK-{number}", member="teo")
    assert client.borrow("BK-4", member="teo")[0] == 409


def test_item_on_loan_is_a_conflict(client):
    client.borrow("BK-1")
    assert client.borrow("BK-1", member="teo") == (409, {"error": "BK-1 is already on loan"})


def test_search_books(client):
    assert client.call("GET", "/books", query="q=lighthouse")[1][0]["title"] == "The Paper Lighthouse"
