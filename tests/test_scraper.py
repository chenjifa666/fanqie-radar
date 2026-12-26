# -*- coding: utf-8 -*-
"""scraper 解析测试（覆盖含 CSS 分号、JS undefined 与尾随 IIFE 的 __INITIAL_STATE__）。"""
from fanqie_index import scraper as S


def test_parse_state_handles_semicolons_undefined_and_iife():
    html = (
        '<script>window.__INITIAL_STATE__={"common":{"css":"a;b;c"},'
        '"rank":{"book_list":[{"bookId":"123","pos_category_id":undefined,'
        '"abstract":"keep undefined literal inside string"}]}};'
        '(function(){var x=1;})();</script>'
    )
    state = S._parse_state(html)
    assert state["common"]["css"] == "a;b;c"
    book = state["rank"]["book_list"][0]
    assert book["pos_category_id"] is None
    assert book["abstract"] == "keep undefined literal inside string"


def test_extract_categories_from_rank_category_type_list():
    state = {
        "rank": {
            "rankCategoryTypeList": {
                "male": [{"id": "1141", "name": "西方奇幻"}],
                "female": [{"id": "1139", "name": "古风世情"}],
            }
        }
    }
    assert S._extract_categories(state, 1, 2) == [{"name": "西方奇幻", "id": "1141"}]
    assert S._extract_categories(state, 0, 2) == [{"name": "古风世情", "id": "1139"}]


def test_normalize_book_preserves_cover_and_fields():
    raw = {
        "bookId": "7654593151348247614",
        "bookName": "测试书名",
        "author": "测试作者",
        "read_count": "550230",
        "abstract": "简介内容",
        "thumbUri": "https://p3-reading-sign.fqnovelpic.com/novel-pic/abc.image?x-expires=9999999999",
        "creationStatus": "1",
    }
    book = S._normalize_book(raw, "西方奇幻")
    assert book["bookid"] == "7654593151348247614"
    assert book["cover"].startswith("https://p3-reading-sign.fqnovelpic.com/")
    assert book["reads"] == "550230"
    assert book["status"] == "连载中"
    assert book["category"] == "西方奇幻"
