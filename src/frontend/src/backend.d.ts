import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ChannelRecord {
    name: string;
    description?: string;
}
export type Time = bigint;
export interface MessageRecord {
    authorUsername: string;
    text: string;
    timestamp: Time;
    channel: string;
}
export interface InviteCode {
    created: Time;
    code: string;
    used: boolean;
}
export interface RSVP {
    name: string;
    inviteCode: string;
    timestamp: Time;
    attending: boolean;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createChannel(name: string, description: string | null): Promise<void>;
    generateInviteCode(): Promise<string>;
    getAllRSVPs(): Promise<Array<RSVP>>;
    getCallerUserRole(): Promise<UserRole>;
    getChannelMessages(channel: string, count: bigint, page: bigint): Promise<Array<MessageRecord>>;
    getChannels(): Promise<Array<ChannelRecord>>;
    getInviteCodes(): Promise<Array<InviteCode>>;
    isCallerAdmin(): Promise<boolean>;
    sendMessage(channel: string, text: string): Promise<void>;
    submitRSVP(name: string, attending: boolean, inviteCode: string): Promise<void>;
}
