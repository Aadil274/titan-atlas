class TestResult:

    def __init__(self, name):
        self.name = name
        self.success = True
        self.messages = []

    def fail(self, message):
        self.success = False
        self.messages.append(message)

    def info(self, message):
        self.messages.append(message)

    def print_result(self):

        status = "PASS" if self.success else "FAIL"

        print(f"{self.name:.<35}{status}")

        for message in self.messages:
            print(f"    {message}")

        print()