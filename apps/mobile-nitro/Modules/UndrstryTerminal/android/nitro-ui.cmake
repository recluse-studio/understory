set(UNDRSTRY_REPO_ROOT "${CMAKE_CURRENT_LIST_DIR}/../../../../..")
set(UNDRSTRY_GHOSTTY_JNILIBS "${UNDRSTRY_REPO_ROOT}/apps/mobile/modules/undrstry-terminal/android/src/main/jniLibs")

add_library(undrstry-ghostty-vt SHARED IMPORTED)
set_target_properties(
  undrstry-ghostty-vt
  PROPERTIES IMPORTED_LOCATION "${UNDRSTRY_GHOSTTY_JNILIBS}/${ANDROID_ABI}/libghostty-vt.so"
)

target_include_directories(
  UndrstryTerminal
  PRIVATE "${UNDRSTRY_REPO_ROOT}/native/libghostty-vt/include"
)

target_link_libraries(UndrstryTerminal undrstry-ghostty-vt log)

# UndrstryTerminal is linked into NitroUIRuntime as a STATIC archive without --whole-archive,
# so lld drops UndrstryTerminalJni.cpp.o because its Java_* JNI exports are only resolved via dlsym.
target_sources(
  NitroUIRuntime
  PRIVATE "${CMAKE_CURRENT_LIST_DIR}/src/main/cpp/UndrstryTerminalJni.cpp"
)
target_include_directories(
  NitroUIRuntime
  PRIVATE "${UNDRSTRY_REPO_ROOT}/native/libghostty-vt/include"
)
target_link_libraries(NitroUIRuntime PRIVATE undrstry-ghostty-vt log)
