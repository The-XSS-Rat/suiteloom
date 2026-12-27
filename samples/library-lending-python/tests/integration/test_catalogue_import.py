import pytest

from lending.catalogue import is_valid_isbn13, load_catalogue, search

pytestmark = pytest.mark.integration

ISBN_EXAMPLES = {
    "978-0-00-000000-2": True,
    "978-0-00-000000-3": False,
    "12345": False,
    "97800000000AB": False,
}


@pytest.fixture
def catalogue_file(tmp_path):
    path = tmp_path / "catalogue.csv"
    path.write_text(
        "isbn,title,author\n"
        "9780000000002,The Paper Lighthouse,Mila Notreal\n"
        "9780000000019,Lighthouse Keepers at Lunch,Oscar Nobody\n",
        encoding="utf-8",
    )
    return path


@pytest.mark.smoke
def test_catalogue_loads_every_row(catalogue_file):
    assert [row["title"] for row in load_catalogue(catalogue_file)] == [
        "The Paper Lighthouse",
        "Lighthouse Keepers at Lunch",
    ]


def test_bad_isbn_is_reported_with_its_line_number(catalogue_file):
    with catalogue_file.open("a", encoding="utf-8") as handle:
        handle.write("9780000000000,Broken Barcode,Nobody\n")

    with pytest.raises(ValueError, match="line 4"):
        load_catalogue(catalogue_file)


@pytest.mark.parametrize("isbn, valid", ISBN_EXAMPLES.items())
def test_isbn_check_digit(isbn, valid):
    assert is_valid_isbn13(isbn) is valid


@pytest.mark.parametrize(
    "words, matches",
    [("lighthouse", 2), ("LUNCH", 1), ("nobody lighthouse", 1), ("submarine", 0)],
)
def test_search_matches_all_words(catalogue_file, words, matches):
    assert len(search(load_catalogue(catalogue_file), words)) == matches
