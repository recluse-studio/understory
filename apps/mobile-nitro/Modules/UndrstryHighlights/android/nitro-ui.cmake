set(UNDRSTRYH_LEXER "${CMAKE_CURRENT_LIST_DIR}/../lexer")

add_library(UndrstryHighlightsLexer STATIC
  "${UNDRSTRYH_LEXER}/undrstry_highlights.c"
  "${UNDRSTRYH_LEXER}/Vendor/highlights/highlights.c"
  "${UNDRSTRYH_LEXER}/Vendor/wasm2c/wasm-rt-impl.c"
  "${UNDRSTRYH_LEXER}/Vendor/wasm2c/wasm-rt-mem-impl.c"
)

set_target_properties(UndrstryHighlightsLexer PROPERTIES
  C_STANDARD 99
  C_EXTENSIONS ON
)

target_include_directories(UndrstryHighlightsLexer
  PUBLIC "${UNDRSTRYH_LEXER}/include"
  PRIVATE
    "${UNDRSTRYH_LEXER}"
    "${UNDRSTRYH_LEXER}/Vendor"
    "${UNDRSTRYH_LEXER}/Vendor/highlights"
    "${UNDRSTRYH_LEXER}/Vendor/wasm2c"
)

# Plain malloc memory with explicit bounds checks: no guard-page signal handlers competing with ART.
target_compile_definitions(UndrstryHighlightsLexer PRIVATE
  WASM_RT_USE_MMAP=0
  WASM_RT_MEMCHECK_BOUNDS_CHECK=1
  WASM_RT_SKIP_SIGNAL_RECOVERY=1
)

# Generated lexers are several times slower unoptimized, so Debug builds use -O2 too.
target_compile_options(UndrstryHighlightsLexer PRIVATE -O2)

target_link_libraries(UndrstryHighlights UndrstryHighlightsLexer)
