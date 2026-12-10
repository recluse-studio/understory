#pragma once

#include <react/renderer/components/UndrstrySourceTextSpec/EventEmitters.h>
#include <react/renderer/components/UndrstrySourceTextSpec/Props.h>
#include <react/renderer/components/UndrstrySourceTextSpec/States.h>
#include <react/renderer/components/view/ConcreteViewShadowNode.h>

namespace facebook::react {
extern const char UndrstrySourceTextRunComponentName[];

using UndrstrySourceTextRunShadowNode =
    ConcreteViewShadowNode<UndrstrySourceTextRunComponentName, UndrstrySourceTextRunProps,
                           UndrstrySourceTextRunEventEmitter, UndrstrySourceTextRunState>;
} // namespace facebook::react
