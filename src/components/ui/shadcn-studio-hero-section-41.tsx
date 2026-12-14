"use client";

import {
  useCallback,
  useEffect,
  useState,
  createContext,
  useContext,
} from "react";
import type {
  ComponentProps,
  KeyboardEvent,
  ReactElement,
  ReactNode,
} from "react";
import Link from "next/link";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleSmallIcon,
  Layers,
  Leaf,
  MenuIcon,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export type NavigationItem = {
  title: string;
  href: string;
};

export type NavigationSection = {
  title: string;
  icon?: ReactNode;
} & (
  | {
      items: NavigationItem[];
      href?: never;
    }
  | {
      items?: never;
      href: string;
    }
);

export type MenuData = {
  id: number | string;
  title?: string;
  category?: string;
  href?: string;
  img: string;
  imgAlt: string;
  userAvatar: string;
  userName?: string;
  userComment: string;
};

export type HeroSection41Props = {
  /** Links rendered in the header navigation (and mobile menu) when hideHeader is false. */
  navigationData?: NavigationSection[];
  /** Product slides shown in the synchronized carousels. */
  menudata?: MenuData[];
  brandName?: string;
  badgeText?: string;
  /** Label of the header call-to-action button. */
  headerCtaLabel?: string;
  heading?: string;
  description?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaHref?: string;
  /** Optional search / filter slot rendered neatly under CTAs. */
  searchSlot?: ReactNode;
  /** Hide built-in fixed header when the layout already provides Navbar. */
  hideHeader?: boolean;
  /** Delay between automatic slides in milliseconds. */
  autoplayDelay?: number;
  className?: string;
};

/* -------------------------------------------------------------------------- */
/*                         UI primitives (self-contained)                     */
/* -------------------------------------------------------------------------- */

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
      },
      size: {
        default: "h-8 gap-1.5 px-2.5",
        lg: "h-10 gap-2 px-5",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

const Button = ({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) => {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
};

const Separator = ({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) => {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  );
};

type CarouselApi = UseEmblaCarouselType[1];
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>;
type CarouselProps = {
  opts?: UseCarouselParameters[0];
  plugins?: UseCarouselParameters[1];
  setApi?: (api: CarouselApi) => void;
};

const CarouselContext = createContext<{
  carouselRef: ReturnType<typeof useEmblaCarousel>[0];
} | null>(null);

const useCarousel = () => {
  const context = useContext(CarouselContext);
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }
  return context;
};

const Carousel = ({
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: ComponentProps<"div"> & CarouselProps) => {
  const [carouselRef, api] = useEmblaCarousel({ ...opts, axis: "x" }, plugins);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        api?.scrollPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        api?.scrollNext();
      }
    },
    [api]
  );

  useEffect(() => {
    if (!api || !setApi) return;
    setApi(api);
  }, [api, setApi]);

  return (
    <CarouselContext.Provider value={{ carouselRef }}>
      <div
        onKeyDownCapture={handleKeyDown}
        className={cn("relative", className)}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
};

const CarouselContent = ({ className, ...props }: ComponentProps<"div">) => {
  const { carouselRef } = useCarousel();

  return (
    <div ref={carouselRef} className="overflow-hidden" data-slot="carousel-content">
      <div className={cn("-ml-4 flex", className)} {...props} />
    </div>
  );
};

const CarouselItem = ({ className, ...props }: ComponentProps<"div">) => {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn("min-w-0 shrink-0 grow-0 basis-full pl-4", className)}
      {...props}
    />
  );
};

const DropdownMenuContent = ({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) => {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            "z-50 max-h-(--available-height) w-(--anchor-width) min-w-32 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
};

const DropdownMenuItem = ({ className, ...props }: MenuPrimitive.Item.Props) => {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={cn(
        "group/dropdown-menu-item relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  );
};

const navigationMenuTriggerStyle = cva(
  "group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all outline-none hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50"
);

const NavigationMenu = ({
  align = "start",
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Root.Props &
  Pick<NavigationMenuPrimitive.Positioner.Props, "align">) => {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      className={cn(
        "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
        className
      )}
      {...props}
    >
      {children}
      <NavigationMenuPrimitive.Portal>
        <NavigationMenuPrimitive.Positioner
          side="bottom"
          sideOffset={8}
          align={align}
          alignOffset={0}
          className="isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)"
        >
          <NavigationMenuPrimitive.Popup className="relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-lg bg-popover text-popover-foreground shadow ring-1 ring-foreground/10 outline-none">
            <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden" />
          </NavigationMenuPrimitive.Popup>
        </NavigationMenuPrimitive.Positioner>
      </NavigationMenuPrimitive.Portal>
    </NavigationMenuPrimitive.Root>
  );
};

const NavigationMenuList = ({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.List>) => {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn("group flex flex-1 list-none items-center justify-center gap-0", className)}
      {...props}
    />
  );
};

const NavigationMenuItem = ({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Item>) => {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" className={cn("relative", className)} {...props} />;
};

const NavigationMenuTrigger = ({
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Trigger.Props) => {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="relative top-px ml-1 size-3 transition duration-300" aria-hidden="true" />
    </NavigationMenuPrimitive.Trigger>
  );
};

const NavigationMenuContent = ({
  className,
  ...props
}: NavigationMenuPrimitive.Content.Props) => {
  return <NavigationMenuPrimitive.Content data-slot="navigation-menu-content" className={cn("h-full w-auto p-1", className)} {...props} />;
};

const NavigationMenuLink = ({
  className,
  ...props
}: NavigationMenuPrimitive.Link.Props) => {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "flex items-center gap-2 rounded-lg p-2 text-sm transition-all outline-none hover:bg-muted focus:bg-muted",
        className
      )}
      {...props}
    />
  );
};

/* -------------------------------------------------------------------------- */
/*                              Optional Header                               */
/* -------------------------------------------------------------------------- */

const MenuNavigation = ({
  navigationData,
  className,
  align = "start",
}: {
  navigationData: NavigationSection[];
  className?: string;
  align?: "start" | "center" | "end";
}) => {
  return (
    <NavigationMenu className={className} align={align}>
      <NavigationMenuList className="flex-wrap justify-start gap-1.5">
        {navigationData.map((navItem) => {
          if (navItem.href) {
            return (
              <NavigationMenuItem key={navItem.title}>
                <NavigationMenuLink
                  href={navItem.href}
                  className={cn(
                    navigationMenuTriggerStyle(),
                    "bg-transparent! px-3 py-1.5 text-sm! text-muted-foreground hover:text-primary"
                  )}
                >
                  {navItem.title}
                </NavigationMenuLink>
              </NavigationMenuItem>
            );
          }

          return (
            <NavigationMenuItem key={navItem.title}>
              <NavigationMenuTrigger className="bg-transparent px-3 py-1.5 text-sm text-muted-foreground hover:text-primary">
                {navItem.title}
              </NavigationMenuTrigger>
              <NavigationMenuContent className="w-auto">
                <ul className="grid w-38 gap-4">
                  <li>
                    {navItem.items?.map((item) => (
                      <NavigationMenuLink key={item.title} href={item.href}>
                        {item.title}
                      </NavigationMenuLink>
                    ))}
                  </li>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
};

const MenuDropdown = ({
  trigger,
  navigationData,
  align = "start",
}: {
  trigger: ReactElement;
  navigationData: NavigationSection[];
  align?: "center" | "end" | "start";
}) => {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger render={trigger} />
      <DropdownMenuContent className="w-56" align={align}>
        {navigationData.map((navItem) => {
          if (navItem.href) {
            return (
              <DropdownMenuItem key={navItem.title} render={<a href={navItem.href} />}>
                {navItem.icon}
                {navItem.title}
              </DropdownMenuItem>
            );
          }

          return (
            <CollapsiblePrimitive.Root key={navItem.title} render={<MenuPrimitive.Group />}>
              <CollapsiblePrimitive.Trigger
                nativeButton={false}
                render={<DropdownMenuItem closeOnClick={false} className="group justify-between" />}
              >
                {navItem.icon}
                <span className="flex-1">{navItem.title}</span>
                <ChevronRightIcon className="shrink-0 transition-transform group-data-panel-open:rotate-90" />
              </CollapsiblePrimitive.Trigger>
              <CollapsiblePrimitive.Panel className="pl-2">
                {navItem.items?.map((item) => (
                  <DropdownMenuItem key={item.title} render={<a href={item.href} />}>
                    <CircleSmallIcon />
                    <span>{item.title}</span>
                  </DropdownMenuItem>
                ))}
              </CollapsiblePrimitive.Panel>
            </CollapsiblePrimitive.Root>
          );
        })}
      </DropdownMenuContent>
    </MenuPrimitive.Root>
  );
};

const Header = ({
  navigationData,
  brandName,
  ctaLabel,
  ctaHref,
}: {
  navigationData: NavigationSection[];
  brandName: string;
  ctaLabel: string;
  ctaHref: string;
}) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 z-50 h-16 w-full border-b border-border transition-all duration-300",
        { "bg-background/95 backdrop-blur-md shadow-xs": isScrolled }
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-md outline-none">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Layers className="h-4 w-4" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-foreground">{brandName}</span>
        </Link>

        <MenuNavigation navigationData={navigationData} className="max-lg:hidden" />

        <div className="flex gap-3">
          <Button size="lg" className="rounded-full" render={<a href={ctaHref} />} nativeButton={false}>
            {ctaLabel}
          </Button>
          <MenuDropdown
            align="end"
            navigationData={navigationData}
            trigger={
              <Button variant="outline" size="icon-lg" className="rounded-full lg:hidden">
                <MenuIcon />
                <span className="sr-only">Menu</span>
              </Button>
            }
          />
        </div>
      </div>
    </header>
  );
};

/* -------------------------------------------------------------------------- */
/*                                Hero section                                */
/* -------------------------------------------------------------------------- */

const HeroSection41 = ({
  navigationData = [],
  menudata = [],
  brandName = "Top Supplements Online",
  badgeText = "Lab-verified clinical botanical formulations",
  headerCtaLabel = "Explore Products",
  heading = "Targeted Botanical Nutrition & Bioactive Formulations",
  description = "Pure, lab-verified botanical supplements engineered for vitality, cognitive resilience, and cellular longevity. Each product features its own dedicated research microsite.",
  primaryCtaLabel = "Explore Formulations",
  secondaryCtaLabel = "Read Research",
  primaryCtaHref = "/products",
  secondaryCtaHref = "/articles",
  searchSlot,
  hideHeader = false,
  autoplayDelay = 3600,
  className,
}: HeroSection41Props) => {
  const [mainApi, setMainApi] = useState<CarouselApi>();
  const [thumbApi, setThumbApi] = useState<CarouselApi>();
  const [commentsApi, setCommentsApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [autoplay] = useState(() =>
    Autoplay({ delay: autoplayDelay, stopOnInteraction: false })
  );

  // Sync all 3 carousels together
  useEffect(() => {
    const apis = [mainApi, thumbApi, commentsApi];
    const cleanups: Array<() => void> = [];

    apis.forEach((api) => {
      if (!api) return;
      const onSelect = () => {
        const selectedIndex = api.selectedScrollSnap();
        setCurrent(selectedIndex);
        apis.forEach((other) => {
          if (other && other !== api) other.scrollTo(selectedIndex);
        });
      };
      api.on("select", onSelect);
      cleanups.push(() => api.off("select", onSelect));
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [mainApi, thumbApi, commentsApi]);

  const handleThumbClick = useCallback(
    (index: number) => {
      mainApi?.scrollTo(index);
    },
    [mainApi]
  );

  return (
    <div className={cn("overflow-x-hidden", className)}>
      {!hideHeader && (
        <Header
          navigationData={navigationData}
          brandName={brandName}
          ctaLabel={headerCtaLabel}
          ctaHref={primaryCtaHref}
        />
      )}

      <section
        className={cn(
          "relative border-b border-border bg-[#F9FAFB] dark:bg-[#121214]/60",
          hideHeader ? "py-10 sm:py-14 lg:py-20" : "pt-24 pb-12 sm:pb-16 lg:pb-24"
        )}
      >
        <div className="mx-auto flex h-full max-w-7xl flex-col gap-10 lg:gap-14 px-4 sm:px-6 lg:px-8">
          {/* Top Row: Left Content + Right Live Product Image Carousel */}
          <div className="grid grid-cols-1 gap-8 gap-y-10 lg:grid-cols-12 items-center">
            <div className="flex w-full flex-col justify-center gap-5 max-lg:items-center lg:col-span-7">
              {badgeText && (
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-white dark:bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-xs">
                  <Leaf className="h-3.5 w-3.5 text-[#10B981]" />
                  <span>{badgeText}</span>
                </div>
              )}

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] leading-[1.12] font-extrabold tracking-tight text-balance max-lg:text-center text-foreground">
                {heading}
              </h1>

              <p className="max-w-xl text-sm sm:text-base lg:text-lg text-muted-foreground max-lg:text-center leading-relaxed">
                {description}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <Button
                  size="lg"
                  className="group relative w-fit overflow-hidden rounded-full text-xs sm:text-sm font-semibold px-6 h-11 before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,color-mix(in_oklab,var(--color-primary-foreground)_45%,transparent)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0]"
                  render={<Link href={primaryCtaHref} />}
                  nativeButton={false}
                >
                  {primaryCtaLabel}
                  <ArrowRightIcon className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full text-xs sm:text-sm font-semibold px-6 h-11 bg-white dark:bg-[#18181B]"
                  render={<Link href={secondaryCtaHref} />}
                  nativeButton={false}
                >
                  {secondaryCtaLabel}
                </Button>
              </div>

              {searchSlot && <div className="w-full max-w-xl pt-2">{searchSlot}</div>}
            </div>

            {/* Right Main Product Carousel */}
            {menudata.length > 0 && (
              <Carousel
                className="w-full lg:col-span-5"
                setApi={setMainApi}
                plugins={[autoplay]}
                opts={{ loop: true }}
              >
                <CarouselContent>
                  {menudata.map((item) => (
                    <CarouselItem
                      key={item.id}
                      className="flex w-full items-center justify-center"
                    >
                      <Link
                        href={item.href || primaryCtaHref}
                        className="group relative w-full max-w-[420px] aspect-[4/3] rounded-3xl border border-border bg-white dark:bg-[#18181B] p-4 shadow-sm overflow-hidden flex items-center justify-center"
                      >
                        <img
                          src={item.img}
                          alt={item.imgAlt}
                          className="h-full w-full object-contain rounded-2xl transition-transform duration-300 group-hover:scale-103"
                        />
                        {(item.title || item.category) && (
                          <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-border bg-white/95 dark:bg-[#121214]/95 backdrop-blur-md px-3.5 py-2 flex items-center justify-between gap-2 shadow-xs">
                            <span className="text-xs font-bold text-foreground truncate">
                              {item.title}
                            </span>
                            {item.category && (
                              <span className="text-[10px] font-mono text-[#10B981] font-semibold shrink-0">
                                {item.category}
                              </span>
                            )}
                          </div>
                        )}
                      </Link>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            )}
          </div>

          {/* Bottom Row: Synchronized Thumbnail Cards + Clinical Review Strip */}
          {menudata.length > 0 && (
            <div className="grid grid-cols-1 gap-8 lg:gap-12 lg:grid-cols-12 items-center">
              <Carousel
                className="relative w-full max-lg:order-2 lg:col-span-7"
                setApi={setThumbApi}
                opts={{ loop: true }}
              >
                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-linear-to-r from-[#F9FAFB] dark:from-[#121214] to-transparent" />
                <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-linear-to-l from-[#F9FAFB] dark:from-[#121214] to-transparent" />
                <CarouselContent className="my-1 flex">
                  {menudata.map((item, index) => (
                    <CarouselItem
                      key={item.id}
                      className="basis-1/2 cursor-pointer sm:basis-1/3 md:basis-1/4 lg:basis-1/3"
                      onClick={() => handleThumbClick(index)}
                    >
                      <div className="relative flex h-32 items-center justify-center px-1">
                        <div
                          className={cn(
                            "absolute bottom-0 -z-0 transition-colors",
                            current === index
                              ? "text-[#111827] dark:text-white"
                              : "text-[#E5E7EB] dark:text-[#27272A]"
                          )}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="161"
                            height="92"
                            viewBox="0 0 161 92"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M0.682517 80.6118L0.501193 39.6946C0.480127 34.9409 3.80852 30.8294 8.46241 29.8603L148.426 0.713985C154.636 -0.579105 160.465 4.16121 160.465 10.504V80.7397C160.465 86.2674 155.98 90.7465 150.453 90.7397L10.6701 90.5674C5.16936 90.5607 0.706893 86.1125 0.682517 80.6118Z"
                              stroke="currentColor"
                              strokeWidth={current === index ? "1.6" : "1"}
                            />
                          </svg>
                        </div>
                        <div className="relative z-10 flex flex-col items-center gap-1 pb-2">
                          <img
                            src={item.img}
                            alt={item.imgAlt}
                            className="h-16 w-24 rounded-xl object-cover border border-border bg-white dark:bg-[#18181B] shadow-xs"
                          />
                          {item.title && (
                            <span className="max-w-[130px] truncate text-[10px] font-semibold text-foreground">
                              {item.title}
                            </span>
                          )}
                        </div>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>

              {/* Synchronized Reviewer / Clinical Highlight Strip */}
              <Carousel
                className="flex w-full items-center justify-center lg:col-span-5"
                setApi={setCommentsApi}
                opts={{ loop: true }}
              >
                <CarouselContent>
                  {menudata.map((item) => (
                    <CarouselItem
                      key={item.id}
                      className="flex h-full min-h-16 w-full items-center gap-4 px-2 sm:px-4"
                    >
                      <img
                        src={item.userAvatar}
                        alt={item.userName || "Reviewer"}
                        className="h-11 w-11 shrink-0 rounded-full object-cover border-2 border-white dark:border-[#27272A] shadow-sm"
                      />
                      <Separator
                        orientation="vertical"
                        className="hidden h-8! w-0.5! rounded-full! bg-[#10B981] sm:block data-vertical:self-center"
                      />
                      <div className="min-w-0">
                        {item.userName && (
                          <p className="text-[11px] font-bold text-foreground">
                            {item.userName}
                          </p>
                        )}
                        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {item.userComment}
                        </p>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HeroSection41;
