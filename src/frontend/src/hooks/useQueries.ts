import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ChannelRecord, InviteCode, MessageRecord } from "../backend.d";
import { UserRole } from "../backend.d";
import { useActor } from "./useActor";

export function useChannels() {
  const { actor, isFetching } = useActor();
  return useQuery<ChannelRecord[]>({
    queryKey: ["channels"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getChannels();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30000,
  });
}

export function useChannelMessages(channel: string, enabled: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<MessageRecord[]>({
    queryKey: ["messages", channel],
    queryFn: async () => {
      if (!actor || !channel) return [];
      return actor.getChannelMessages(channel, BigInt(50), BigInt(0));
    },
    enabled: !!actor && !isFetching && enabled && !!channel,
    refetchInterval: 3000,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60000,
  });
}

export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) return UserRole.guest;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60000,
  });
}

export function useInviteCodes() {
  const { actor, isFetching } = useActor();
  return useQuery<InviteCode[]>({
    queryKey: ["inviteCodes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInviteCodes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      channel,
      text,
    }: { channel: string; text: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.sendMessage(channel, text);
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["messages", variables.channel],
      });
    },
  });
}

export function useCreateChannel() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
    }: { name: string; description: string | null }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createChannel(name, description);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["channels"] });
    },
  });
}

export function useGenerateInviteCode() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.generateInviteCode();
    },
  });
}
