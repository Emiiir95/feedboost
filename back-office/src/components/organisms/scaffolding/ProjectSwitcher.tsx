import { ChevronsUpDown } from 'lucide-react';
import React, { useMemo } from 'react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/shadcn/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/shadcn/sidebar';

interface ProjectOption {
  id: string;
  name: string;
  logo?: React.ElementType;
}

interface ProjectSwitcherProps {
  title?: string;
  projects: ProjectOption[];
  activeProjectId: string;
  onChange: (projectId: string) => void;
}

export const ProjectSwitcher = ({ title, projects, activeProjectId, onChange }: ProjectSwitcherProps) => {
  const { isMobile } = useSidebar();

  const activeProject = useMemo(
    () => projects.find(p => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const ActiveProjectLogo = activeProject?.logo;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                {ActiveProjectLogo ? (
                  <ActiveProjectLogo className="size-4" />
                ) : (
                  <span className="text-xs font-semibold">{activeProject?.name?.[0] ?? '?'}</span>
                )}
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{activeProject?.name}</span>
              </div>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? 'bottom' : 'right'}
            sideOffset={4}
          >
            {title && <DropdownMenuLabel className="text-xs text-muted-foreground">{title}</DropdownMenuLabel>}
            {projects.map(project => (
              <DropdownMenuItem key={project.id} onClick={() => onChange(project.id)} className="gap-2 p-2">
                <div className="flex size-6 items-center justify-center rounded-sm border bg-background">
                  {project.logo ? (
                    <project.logo className="size-4 shrink-0" />
                  ) : (
                    <span className="text-[10px] font-semibold">{project.name[0]}</span>
                  )}
                </div>
                {project.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
