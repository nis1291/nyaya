"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, FileText, Scale, Settings, PanelLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
  useSidebar,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Logo } from "./logo"
import { UserNav } from "./user-nav"
import { ThemeToggle } from "./theme-toggle"

interface NavItem {
  href: string
  icon: React.ElementType
  label: string
  tooltip?: string;
}

const navItems: NavItem[] = [
  { href: "/", icon: Home, label: "Dashboard", tooltip: "Dashboard" },
  { href: "/summarizer", icon: FileText, label: "Case Summarizer", tooltip: "Case Summarizer" },
  { href: "/judgment-generator", icon: Scale, label: "Judgment Generator", tooltip: "Judgment Generator" },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { state: sidebarState, isMobile, toggleSidebar } = useSidebar();
  const isCollapsed = sidebarState === "collapsed";

  const sidebarContent = (
    <>
      <SidebarHeader className="p-0">
        <div className={cn(
            "flex h-16 items-center justify-between px-3",
             isCollapsed && !isMobile ? "justify-center" : ""
            )}>
          <Logo collapsed={isCollapsed && !isMobile} />
          {!isMobile && sidebarState === "expanded" && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleSidebar}>
              <PanelLeft />
            </Button>
          )}
        </div>
      </SidebarHeader>
      <ScrollArea className="flex-1">
        <SidebarContent>
          <SidebarMenu className="px-3 py-2">
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} passHref legacyBehavior>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={{ children: item.tooltip, hidden: isMobile || !isCollapsed }}
                    className="justify-start"
                  >
                    <a>
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </ScrollArea>
      <SidebarFooter className="p-3">
        <Link href="/settings" passHref legacyBehavior>
            <SidebarMenuButton
                asChild
                isActive={pathname === "/settings"}
                tooltip={{ children: "Settings", hidden: isMobile || !isCollapsed }}
                className="justify-start"
            >
            <a>
                <Settings className="h-5 w-5" />
                <span>Settings</span>
            </a>
            </SidebarMenuButton>
        </Link>
      </SidebarFooter>
    </>
  )

  return (
    <div className="flex min-h-screen w-full">
       <Sidebar collapsible={isMobile ? "offcanvas" : "icon"}>
        {sidebarContent}
      </Sidebar>
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            {isMobile && (
              <Button variant="ghost" size="icon" onClick={toggleSidebar} className="-ml-2">
                <PanelLeft />
              </Button>
            )}
             <h1 className="text-lg font-semibold md:text-xl">
                {navItems.find(item => item.href === pathname)?.label || "NyayaMitra"}
             </h1>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <UserNav />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
