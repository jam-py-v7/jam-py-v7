import os

def test_bootstrap_zephyr_bs6_exists_and_valid():
    path = "css/bs6/bootstrap-zephyr.css"
    assert os.path.exists(path), f"{path} does not exist"

    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    assert "v6.0.0-alpha.1" in content or "Bootstrap" in content
    assert "Inter" in content
    assert "--bs-primary" in content
    assert "#3459e6" in content
    assert ".card" in content
    assert ".breadcrumb" in content
    assert ".nav-tabs" in content
    print("ALL TESTS PASSED")

if __name__ == "__main__":
    test_bootstrap_zephyr_bs6_exists_and_valid()
