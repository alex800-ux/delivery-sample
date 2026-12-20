import unittest

from main import greet


class GreetTests(unittest.TestCase):
    def test_greet(self) -> None:
        self.assertEqual(greet("мир"), "Привет, мир!")


if __name__ == "__main__":
    unittest.main()
