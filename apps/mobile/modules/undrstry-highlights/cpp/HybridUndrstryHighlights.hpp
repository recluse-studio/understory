#pragma once

#include "HybridUndrstryHighlightsSpec.hpp"

namespace margelo::nitro::undrstryhighlights {

class HybridUndrstryHighlights : public HybridUndrstryHighlightsSpec {
public:
  HybridUndrstryHighlights() : HybridObject(TAG) {}

  std::optional<std::shared_ptr<ArrayBuffer>> tokenize(SourceText source,
                                                       double language) override;
};

} // namespace margelo::nitro::undrstryhighlights
