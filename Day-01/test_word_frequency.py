import re


def count_word_frequency(text: str) -> dict[str, int]:
    words = re.findall(r"[A-Za-z0-9]+", text.lower())
    frequencies: dict[str, int] = {}

    for word in words:
        frequencies[word] = frequencies.get(word, 0) + 1

    return frequencies


def test_normal_input():
    assert count_word_frequency("red blue red") == {"red": 2, "blue": 1}


def test_case_insensitive():
    assert count_word_frequency("Python python PYTHON") == {"python": 3}


def test_punctuation():
    assert count_word_frequency("hello, hello!") == {"hello": 2}


def test_empty_input():
    assert count_word_frequency("") == {}


def test_numbers():
    assert count_word_frequency("room 12 room 12") == {"room": 2, "12": 2}
