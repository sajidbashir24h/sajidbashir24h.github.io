---
title: "Engineering a School Transit Safety System"
project_id: "school-transit-safety"
seo_title: "School Bus Tracking and Safety Case Study"
date: 2026-07-05
description: "A safety platform case study covering RFID boarding events, GPS tracking, routes, geofences, ETA, parent notifications, anomalies, and transport administration."
categories: ["Intelligent Infrastructure"]
category_slug: "intelligent-infrastructure"
technologies: ["PHP", "MySQL", "JavaScript", "RFID", "GPS", "Maps APIs", "SMS", "Email"]
industries: ["Education", "Transportation", "Public Safety"]
capabilities: ["IoT Integration", "Live Tracking", "Geofencing", "Safety Alerts", "Parent Communication", "Route Operations"]
tags: ["school bus tracking system", "student RFID safety", "GPS school transport platform", "parent bus notifications", "school transit management"]
featured: true
focus: "Turning device events into accountable student transit"
evidence: "600+ hours | 2020"
visual_case: true
---

> **Confidentiality notice:** School, student, parent, driver, vehicle, route, device, location, and credential data are excluded. The route visualization uses fabricated locations.

## Where is the student now?

{{< project-signature type="safety" >}}
{{< project-deep-dive type="safety" >}}

That question requires more than a dot on a map. The system correlated RFID boarding and alighting events with assigned students, vehicles, routes, stops, GPS position, schedule expectations, and notification policy.

## Two event streams, one safety record

### Identity stream

An RFID reader produced a tag event. The platform resolved the tag assignment, vehicle context, timestamp, and direction of travel to create a boarding or alighting record. Unknown or unexpected tags entered an exception path.

### Location stream

GPS devices reported coordinates and time. The platform associated them with a vehicle journey, updated its latest known position, evaluated route/geofence expectations, and produced ETA or deviation signals.

The streams met at the active journey, allowing an authorized parent or administrator to understand both vehicle movement and student transit state.

## Safety decision table

| Observed condition | System response |
|---|---|
| Expected boarding | Record event and issue configured confirmation |
| Student not observed at checkpoint | Raise an exception for authorized review |
| Vehicle leaves route corridor | Log deviation and notify transport operations |
| Student exits at an unexpected stop | Create a high-priority anomaly event |
| Device becomes silent | Mark position stale rather than implying live tracking |

## Hardware, roles, and exception workflows

The system covered RFID tag enrollment and reader events, bus/GPS device assignment, route and stop definitions, scheduled journeys, geofence zones, boarding/alighting records, anomaly alerts, incidents, guardian preferences, SMS/email history, and compliance reports.

Parents could see only linked children and received time-limited transit context. Drivers worked with assigned vehicles and journeys. Transport administrators managed fleet, route, stops, and assignments. Sensitive policy changes and incident access required stronger administrative authority and audit logging.

| Failure mode | Design response | Alternative |
|---|---|---|
| Repeated RFID read | Deduplicate tag, vehicle, direction, and time window | Record every hardware event and reconcile later |
| GPS silence | Show last-known timestamp and stale state | Continue animating the route, which creates false confidence |
| Route deviation | Compare fresh coordinates with a cached corridor/geofence | Constant third-party routing calls are flexible but add latency and cost |
| Parent notification outage | Persist safety event and retry communication asynchronously | Couple event creation to SMS success and risk losing the event |
| Historical location sensitivity | Bounded retention and role-limited access | Indefinite storage helps investigation but increases privacy exposure |

## Privacy and reliability

Location and child-safety data require least-privilege access, limited retention, protected transport, attributable administration, and careful notification content. Parent access was constrained to linked students. Device identifiers were not treated as user credentials.

SMS and email delivery remained asynchronous. A failed notification did not erase the underlying safety event, and repeated device messages did not generate repeated transit records. GPS freshness was visible so users could distinguish current position from the last known point.

## Technical contribution

The application joined hardware integration, geospatial context, operational workflows, and parent communication with a conventional PHP/MySQL core. Its lasting lesson is that IoT safety systems need an explicit semantic layer: raw tag reads and coordinates become useful only when resolved into accountable journeys, people, expectations, and exceptions.
