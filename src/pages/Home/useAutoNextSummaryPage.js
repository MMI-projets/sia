import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { getNextSummaryPath, getPreviousSummaryPath } from "./summaryNavigation";

export default function useAutoNextSummaryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isTransitioningRef = useRef(false);

  const navigateWithTransition = (targetPath, direction) => {
    if (!targetPath || isTransitioningRef.current) {
      return;
    }

    isTransitioningRef.current = true;
    document.documentElement.dataset.summaryTransition = direction;

    const performNavigation = () => {
      navigate(targetPath, { state: { summaryDirection: direction } });
    };

    if (typeof document.startViewTransition === "function") {
      const transition = document.startViewTransition(performNavigation);
      transition.finished.finally(() => {
        delete document.documentElement.dataset.summaryTransition;
        isTransitioningRef.current = false;
      });
      return;
    }

    performNavigation();
    setTimeout(() => {
      delete document.documentElement.dataset.summaryTransition;
      isTransitioningRef.current = false;
    }, 420);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  useEffect(() => {
    const handleWheel = (event) => {
      if (isTransitioningRef.current) {
        return;
      }

      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const pageHeight = document.documentElement.scrollHeight;
      const remaining = pageHeight - (scrollY + viewportHeight);

      if (event.deltaY > 0 && remaining <= 8) {
        navigateWithTransition(getNextSummaryPath(location.pathname), "next");
      }

      if (event.deltaY < 0 && scrollY <= 8) {
        navigateWithTransition(getPreviousSummaryPath(location.pathname), "prev");
      }
    };

    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      if (isTransitioningRef.current) {
        lastScrollY = window.scrollY;
        return;
      }

      const currentY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const pageHeight = document.documentElement.scrollHeight;
      const remaining = pageHeight - (currentY + viewportHeight);
      const scrollingDown = currentY > lastScrollY;
      const scrollingUp = currentY < lastScrollY;
      lastScrollY = currentY;

      if (scrollingDown && remaining <= 8) {
        navigateWithTransition(getNextSummaryPath(location.pathname), "next");
      }

      if (scrollingUp && currentY <= 8) {
        navigateWithTransition(getPreviousSummaryPath(location.pathname), "prev");
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [location.pathname, navigate]);
}
