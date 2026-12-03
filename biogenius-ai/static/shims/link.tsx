import { forwardRef, type AnchorHTMLAttributes } from "react";
import { useRouterState } from "../router";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string; prefetch?: boolean; replace?: boolean; scroll?: boolean };

const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, prefetch: _p, replace, scroll: _s, onClick, ...rest }, ref) {
  const r = useRouterState();
  return (
    <a
      ref={ref}
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || /^[a-z]+:/i.test(href)) return;
        e.preventDefault();
        r.navigate(href, replace);
      }}
    />
  );
});
export default Link;
