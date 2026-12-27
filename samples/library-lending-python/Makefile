.PHONY: smoke regression full

smoke:
	python -m pytest -m smoke

regression:
	python -m pytest -m "smoke or regression"

full:
	python -m pytest
