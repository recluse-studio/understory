#pragma once

#include <UndrstryHighlights/HybridUndrstryHighlightsSpec.hpp>

namespace margelo::nitro::app::undrstryhighlights {

class HybridUndrstryHighlights : public HybridUndrstryHighlightsSpec {
public:
  HybridUndrstryHighlights() = default;

  std::optional<ArrayBuffer> tokenize(const std::string& source, double language) override;
};

} // namespace margelo::nitro::app::undrstryhighlights
