#pragma once

#include "UndrstrySourceTextRunShadowNode.h"

#include <react/renderer/componentregistry/ComponentDescriptorProviderRegistry.h>
#include <react/renderer/core/ConcreteComponentDescriptor.h>

namespace facebook::react {
using UndrstrySourceTextRunComponentDescriptor =
    ConcreteComponentDescriptor<UndrstrySourceTextRunShadowNode>;

void UndrstrySourceTextRunSpec_registerComponentDescriptorsFromCodegen(
    std::shared_ptr<const ComponentDescriptorProviderRegistry> registry);
} // namespace facebook::react
