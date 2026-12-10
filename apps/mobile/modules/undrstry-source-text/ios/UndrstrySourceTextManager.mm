#import <React/RCTUIManager.h>
#import <React/RCTViewManager.h>

@interface UndrstrySourceTextManager : RCTViewManager
@end

@implementation UndrstrySourceTextManager

RCT_EXPORT_MODULE(UndrstrySourceText)

- (UIView *)view {
  return [[UIView alloc] init];
}

@end

@interface UndrstrySourceTextRunManager : RCTViewManager
@end

@implementation UndrstrySourceTextRunManager

RCT_EXPORT_MODULE(UndrstrySourceTextRun)

- (UIView *)view {
  return nil;
}

@end
