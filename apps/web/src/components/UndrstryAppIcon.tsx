// The production icon, as GitHub shows the Understory app, whatever this build's channel.
import appIconUrl from "../../../../assets/prod/undrstry-black-web-apple-touch-180.png";

export function UndrstryAppIcon(props: { readonly className?: string }) {
  return <img src={appIconUrl} alt="" className={props.className} />;
}
