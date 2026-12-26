ZCC ?= zcc
JNEXT ?= jnext

# Bundle a font so the same NEX also works without a Spectrum ROM.
ZCCFLAGS = +zxn -clib=sdcc_iy -pragma-redirect:CRT_OTERM_FONT_8X8=_font_8x8_clairsys
EMULATOR = "$(JNEXT)" --no-sdcard --no-nextpi --no-esp --load build/hello.nex
SCREENSHOTS = build/initial.png build/idle.png build/after-space.png

.PHONY: all run test clean

# Always build the NEX and its matching symbol map together.
all:
	mkdir -p build
	$(RM) build/hello.nex build/hello.map
	$(ZCC) $(ZCCFLAGS) -m src/hello.c -o build/hello -subtype=nex -create-app -Cz--clean
	@test -s build/hello.nex && test -s build/hello.map

run: all
	$(EMULATOR)

test: all
	$(RM) $(SCREENSHOTS)
	@set -e; for scenario in idle space; do \
		echo "Testing $$scenario"; \
		$(EMULATOR) --headless --map build/hello.map \
			--script tests/initial.jds --script tests/$$scenario.jds \
			--delayed-automatic-exit-frames 80; \
	done
	@for image in $(SCREENSHOTS); do \
		test -s "$$image" || { echo "Missing screenshot: $$image"; exit 1; }; \
	done
	@echo "Both screen and state tests passed."

clean:
	$(RM) -r build
