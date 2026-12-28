#!/usr/bin/env python3
"""TTS 대본에 남은 숫자·영문·기호와 흔한 읽기 실수를 표시한다. 고치지는 않는다."""
import re, sys

CHECKS = [
    (r"\d+", "숫자가 남아 있음"),
    (r"[A-Za-z]+", "영문이 남아 있음"),
    (r"[%℃℉₩$€¥㎡㎞㎏~+=&@#/]", "기호가 남아 있음"),
    (r"(?<![가-힣])(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|서른|마흔|쉰)\s?(?:퍼센트|개월|원(?=[이을은에\s,.]|$))", "한자어 수를 써야 할 수 있음"),
    (r"(?<![가-힣])(?:일|이|삼|사|오|육|칠|팔|구|십|십일|십이)\s?(?:시(?=에|부터|까지|[\s,.]|$)|(?:개|명|마리|살)(?=[은는이가을를도의와과씩만,.\s]|$))", "고유어 수를 써야 할 수 있음"),
    (r"(?<![가-힣])(?:육월|십월)", "유월/시월 확인"),
]

def check(text):
    return [(n, m.group(), why)
            for n, line in enumerate(text.splitlines(), 1)
            for pat, why in CHECKS
            for m in re.finditer(pat, line)]

if __name__ == "__main__":
    src = open(sys.argv[1], encoding="utf-8-sig").read() if len(sys.argv) > 1 else sys.stdin.read()
    found = check(src)
    for n, word, why in found:
        print(f"{n}행: '{word}' - {why}")
    print(f"확인할 곳 {len(found)}개")
