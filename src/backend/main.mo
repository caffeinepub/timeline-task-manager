import List "mo:core/List";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Array "mo:core/Array";

actor {
  let events = List.empty<Event>();
  var nextId = 1;

  type EventStatus = {
    #starting;
    #waiting;
    #failed;
    #reprocess;
  };

  type Event = {
    id : Nat;
    title : Text;
    description : Text;
    scheduledTime : Text;
    assignedTo : Text;
    comment : Text;
    email : Text;
    phone : Text;
    status : EventStatus;
    createdAt : Int;
  };

  module Event {
    public func compare(event1 : Event, event2 : Event) : Order.Order {
      Nat.compare(event1.id, event2.id);
    };
  };

  func getEventIndex(id : Nat) : ?Nat {
    events.toArray().findIndex(func(evt) { evt.id == id });
  };

  public shared ({ caller }) func addEvent(
    title : Text,
    description : Text,
    scheduledTime : Text,
    assignedTo : Text,
    comment : Text,
    email : Text,
    phone : Text,
    status : EventStatus
  ) : async Nat {
    let newEvent = {
      id = nextId;
      title;
      description;
      scheduledTime;
      assignedTo;
      comment;
      email;
      phone;
      status;
      createdAt = 0;
    };

    events.add(newEvent);
    nextId += 1;
    nextId - 1;
  };

  public query ({ caller }) func getEvents() : async [Event] {
    events.toArray().sort();
  };

  public shared ({ caller }) func updateEventStatus(id : Nat, newStatus : EventStatus) : async () {
    let index = switch (getEventIndex(id)) {
      case (null) { Runtime.trap("Event not found") };
      case (?idx) { idx };
    };

    let array = events.toArray();
    let updatedArray = array.map(
      func(x) {
        if (x.id == id) {
          {
            id = x.id;
            title = x.title;
            description = x.description;
            scheduledTime = x.scheduledTime;
            assignedTo = x.assignedTo;
            comment = x.comment;
            email = x.email;
            phone = x.phone;
            status = newStatus;
            createdAt = x.createdAt;
          };
        } else {
          x;
        };
      }
    );

    events.clear();
    events.addAll(updatedArray.values());
  };

  public shared ({ caller }) func updateEvent(
    id : Nat,
    title : Text,
    description : Text,
    scheduledTime : Text,
    assignedTo : Text,
    comment : Text,
    email : Text,
    phone : Text,
    status : EventStatus
  ) : async () {
    let index = switch (getEventIndex(id)) {
      case (null) { Runtime.trap("Event not found") };
      case (?idx) { idx };
    };

    let array = events.toArray();
    let updatedArray = array.map(
      func(x) {
        if (x.id == id) {
          {
            id = x.id;
            title;
            description;
            scheduledTime;
            assignedTo;
            comment;
            email;
            phone;
            status;
            createdAt = x.createdAt;
          };
        } else {
          x;
        };
      }
    );

    events.clear();
    events.addAll(updatedArray.values());
  };

  public shared ({ caller }) func deleteEvent(id : Nat) : async () {
    let index = switch (getEventIndex(id)) {
      case (null) { Runtime.trap("Event not found") };
      case (?idx) { idx };
    };

    let array = events.toArray();
    let filteredArray = array.filter(
      func(evt) {
        evt.id != id;
      }
    );

    events.clear();
    events.addAll(filteredArray.values());
  };

  public shared ({ caller }) func initializeSeedData() : async () {
    if (events.isEmpty()) {
      let seedEvents = [
        {
          id = nextId;
          title = "Project Kickoff";
          description = "Kickoff meeting for new timeline project";
          scheduledTime = "2024-06-12 09:00";
          assignedTo = "Alice Johnson";
          comment = "Check project plan before meeting";
          email = "alice.johnson@example.com";
          phone = "555-1234";
          status = #starting;
          createdAt = 1717868400;
        },
        {
          id = nextId + 1;
          title = "Client Presentation";
          description = "Present new features to client";
          scheduledTime = "2024-06-15 14:00";
          assignedTo = "Bob Smith";
          comment = "Send slides to client prior to meeting";
          email = "bob.smith@example.com";
          phone = "555-5678";
          status = #waiting;
          createdAt = 1718134800;
        },
        {
          id = nextId + 2;
          title = "System Upgrade";
          description = "Perform scheduled system upgrade";
          scheduledTime = "2024-06-20 01:00";
          assignedTo = "Carol Martinez";
          comment = "Notify users about maintenance window";
          email = "carol.martinez@example.com";
          phone = "555-9012";
          status = #failed;
          createdAt = 1718563200;
        },
        {
          id = nextId + 3;
          title = "Bug Fix Deployment";
          description = "Deploy critical bug fixes to production";
          scheduledTime = "2024-06-22 20:00";
          assignedTo = "David Lee";
          comment = "Coordinate with QA for testing";
          email = "david.lee@example.com";
          phone = "555-3456";
          status = #reprocess;
          createdAt = 1718761200;
        },
        {
          id = nextId + 4;
          title = "Marketing Campaign Launch";
          description = "Launch new marketing campaign for product";
          scheduledTime = "2024-06-25 10:00";
          assignedTo = "Evelyn White";
          comment = "Prepare launch materials";
          email = "evelyn.white@example.com";
          phone = "555-7890";
          status = #waiting;
          createdAt = 1718991600;
        },
      ];
      events.clear();
      events.addAll(seedEvents.values());
      nextId += seedEvents.size();
    };
  };
};
