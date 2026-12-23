"use client";

import type { MouseEvent, ReactNode } from "react";

type SmoothScrollLinkProps = {
    href: `#${string}`;
    className: string;
    children: ReactNode;
};

export default function SmoothScrollLink({ href, className, children }: SmoothScrollLinkProps) {
    function handleClick(event: MouseEvent<HTMLAnchorElement>) {
        event.preventDefault();
        document.getElementById(href.slice(1))?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }

    return (
        <a href={href} className={className} onClick={handleClick}>
            {children}
        </a>
    );
}
