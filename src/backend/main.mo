import Text "mo:core/Text";
import Time "mo:core/Time";
import Random "mo:core/Random";
import Map "mo:core/Map";
import Blob "mo:core/Blob";
import AccessControl "authorization/access-control";
import InviteLinksModule "invite-links/invite-links-module";
import MixinAuthorization "authorization/MixinAuthorization";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Int "mo:core/Int";

actor {
  // Authorization system (from core prefabricated component)
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Invite links system state (from prefabricated component)
  let inviteLinksState = InviteLinksModule.initState();

  // User profile type (required by frontend)
  public type UserProfile = {
    name : Text;
  };

  // Additional types for communication
  public type MessageRecord = {
    authorUsername : Text;
    text : Text;
    channel : Text;
    timestamp : Time.Time;
  };

  public type MemberRecord = {
    username : Text;
    role : Text;
    joinTime : Time.Time;
  };

  public type ChannelRecord = {
    name : Text;
    description : ?Text;
  };

  public type InviteToken = {
    token : Blob;
    createdBy : Text;
    createdAt : Time.Time;
    used : Bool;
  };

  // State storage (keeping it simple as most logic is in the core systems)
  let userProfiles = Map.empty<Text, UserProfile>();
  let members = Map.empty<Text, MemberRecord>();
  let messages = Map.empty<Text, List.List<MessageRecord>>();
  let channels = Map.empty<Text, ChannelRecord>();
  let invites = Map.empty<Blob, InviteToken>();

  // -- EXTENSION: INVITE LINKS COMPONENT (RQ-304) --
  // The following functions are required and cannot be removed:

  // Generate invite code (admin only)
  public shared ({ caller }) func generateInviteCode() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can generate invite codes");
    };
    let blob = await Random.blob();
    let code = InviteLinksModule.generateUUID(blob);
    InviteLinksModule.generateInviteCode(inviteLinksState, code);
    code;
  };

  // Submit RSVP (public, requires valid invite code)
  public func submitRSVP(name : Text, attending : Bool, inviteCode : Text) : async () {
    InviteLinksModule.submitRSVP(inviteLinksState, name, attending, inviteCode);
  };

  // Get all RSVPs (admin only)
  public query ({ caller }) func getAllRSVPs() : async [InviteLinksModule.RSVP] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view RSVPs");
    };
    InviteLinksModule.getAllRSVPs(inviteLinksState);
  };

  // Get all invite codes (admin only)
  public query ({ caller }) func getInviteCodes() : async [InviteLinksModule.InviteCode] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view invite codes");
    };
    InviteLinksModule.getInviteCodes(inviteLinksState);
  };

  // Communication system (from your task description)
  // NOTE: Most logic is handled through the invite links component,
  // so this section can remain as-is
  public shared ({ caller }) func sendMessage(channel : Text, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can send messages");
    };

    // Validate channel exists
    switch (channels.get(channel)) {
      case (null) { Runtime.trap("Channel does not exist") };
      case (?_) {};
    };

    let message : MessageRecord = {
      authorUsername = caller.toText();
      text = text;
      channel = channel;
      timestamp = Time.now();
    };

    // Add message to channel
    switch (messages.get(channel)) {
      case (?msgList) {
        messages.add(channel, List.singleton<MessageRecord>(message));
      };
      case (null) {
        messages.add(channel, List.singleton<MessageRecord>(message));
      };
    };
  };

  // Get messages for channel (paginated)
  public query ({ caller }) func getChannelMessages(channel : Text, count : Nat, page : Nat) : async [MessageRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view messages");
    };

    switch (messages.get(channel)) {
      case (null) { [] };
      case (?msgList) {
        let allMessages = msgList.toArray();
        let totalMessages = allMessages.size();
        let start = page * count;

        if (start >= totalMessages) {
          return [];
        };

        let end = Int.min(start + count, totalMessages);
        Array.tabulate<MessageRecord>(end.toNat() - start, func(i) { allMessages[start + i] });
      };
    };
  };

  // Get all channels
  public query ({ caller }) func getChannels() : async [ChannelRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view channels");
    };

    let channelArray = channels.values().toArray();
    channelArray;
  };

  // Create a new channel (admin only)
  public shared ({ caller }) func createChannel(name : Text, description : ?Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create channels");
    };

    if (name.size() == 0) {
      Runtime.trap("Channel name cannot be empty");
    };

    switch (channels.get(name)) {
      case (?_) { Runtime.trap("Channel already exists") };
      case (null) {};
    };

    let channel : ChannelRecord = {
      name = name;
      description = description;
    };

    channels.add(name, channel);
    messages.add(name, List.empty<MessageRecord>());
  };
};
