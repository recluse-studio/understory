#import "UndrstrySourceTextRun.h"
#import <React/RCTFabricComponentsPlugins.h>
#import "UndrstrySourceTextRunComponentDescriptor.h"
#import <react/renderer/components/UndrstrySourceTextSpec/Props.h>
#import <react/renderer/components/UndrstrySourceTextSpec/RCTComponentViewHelpers.h>

using namespace facebook::react;

@interface UndrstrySourceTextRun () <RCTUndrstrySourceTextRunViewProtocol>

@end

@implementation UndrstrySourceTextRun {
  NSString *_text;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider {
  return concreteComponentDescriptorProvider<
      UndrstrySourceTextRunComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame {
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps =
        std::make_shared<const UndrstrySourceTextRunProps>();
    _props = defaultProps;
  }
  return self;
}

- (void)updateProps:(Props::Shared const &)props
           oldProps:(Props::Shared const &)oldProps {
  const auto &oldViewProps =
      *std::static_pointer_cast<UndrstrySourceTextRunProps const>(_props);
  const auto &newViewProps =
      *std::static_pointer_cast<UndrstrySourceTextRunProps const>(props);

  if (newViewProps.text != oldViewProps.text) {
    NSString *text = [NSString stringWithUTF8String:newViewProps.text.c_str()];
    _text = text;
  }

  [super updateProps:props oldProps:oldProps];
}

+ (BOOL)shouldBeRecycled {
  return NO;
}

Class<RCTComponentViewProtocol> UndrstrySourceTextRunCls(void) {
  return UndrstrySourceTextRun.class;
}

@end
