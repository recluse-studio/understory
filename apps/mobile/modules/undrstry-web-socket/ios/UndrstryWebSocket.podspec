Pod::Spec.new do |s|
  s.name = 'UndrstryWebSocket'
  s.version = '1.0.0'
  s.summary = 'WebSocket client with permessage-deflate for Understory mobile.'
  s.description = 'React Native ships SocketRocket on iOS, which never negotiates compression. This module dials the Understory server through URLSessionWebSocketTask, which offers permessage-deflate on its own.'
  s.author = 'Undrstry Tools'
  s.homepage = 'https://undrstrytools.com'
  s.platform = :ios, '18.0'
  s.source = { :path => '.' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
end
