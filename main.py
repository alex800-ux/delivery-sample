import sys


def greet(name: str) -> str:
    return f"Привет, {name}!"


def main() -> None:
    name = sys.argv[1] if len(sys.argv) > 1 else "мир"
    print(greet(name))


if __name__ == "__main__":
    main()
