import { useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/mochi/account";
import { cn } from "@/lib/utils";

export function Avatar({ size = 28, className }: { size?: number; className?: string }) {
  const account = useAccount((s) => s.account);
  const initial = (account?.displayName ?? "?").slice(0, 1).toUpperCase();
  return account?.avatarUrl ? (
    <img
      src={account.avatarUrl}
      alt=""
      referrerPolicy="no-referrer"
      width={size}
      height={size}
      className={cn("shrink-0 rounded-full border-2 border-card object-cover shadow-soft", className)}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      className={cn("grid shrink-0 place-items-center rounded-full bg-lavender font-display text-xs font-bold text-lavender-foreground", className)}
      style={{ width: size, height: size }}
    >
      {initial}
    </span>
  );
}

export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const account = useAccount((s) => s.account);
  const navigate = useNavigate();

  const signOut = async () => {
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "squish flex items-center gap-2 rounded-full text-left",
          compact ? "p-0.5" : "w-full bg-card px-1.5 py-1 pr-3 shadow-soft hover:bg-accent",
        )}
        aria-label="Account"
      >
        <Avatar />
        {!compact && (
          <span className="min-w-0 flex-1 truncate text-xs font-bold">{account?.displayName ?? "You"}</span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side={compact ? "right" : "top"} className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="text-sm font-bold">{account?.displayName}</div>
          {account?.email && <div className="truncate text-xs text-muted-foreground">{account.email}</div>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
