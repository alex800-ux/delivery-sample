import io
import unittest
from contextlib import redirect_stdout
from unittest.mock import patch

from main import greet, main


class GreetTests(unittest.TestCase):
    def test_greet(self) -> None:
        self.assertEqual(greet("мир"), "Привет, мир!")

    def test_main_uses_name_argument(self) -> None:
        output = io.StringIO()
        with patch("sys.argv", ["main.py", "Alex"]), redirect_stdout(output):
            main()
        self.assertEqual(output.getvalue(), "Привет, Alex!\n")


if __name__ == "__main__":
    unittest.main()
