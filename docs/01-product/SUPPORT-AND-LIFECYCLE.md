# PhairCom · Support Channels and End of Life (DOC-02)

**Status:** decided for the browser profile. The channels of the native profiles are published with the first release of that profile.

## 1. The rule

A person who uses the profile must be able to reach a channel that answers within a stated time, and the channel must not depend on an account that the product itself does not have. The profile stores no account, so a channel that needs a sign-in cannot be the only way.

## 2. The channels per delivery profile

| Profile | Channel for errors and questions | Channel for accessibility problems | Response time |
| --- | --- | --- | --- |
| Browser profile (public demo and self-hosted) | The issue tracker of the repository, the public one: <https://github.com/mazer666/PhairCom/issues> | The same tracker, marked `accessibility` | A first answer within 10 working days |
| Browser profile, self-hosted by a school or an organisation | The address of the organisation that hosts the profile | The same address | As the organisation states |
| macOS, Linux and Windows (native shells) | The issue tracker of the repository | The same tracker, marked `accessibility` | A first answer within 10 working days |
| Android and iOS/iPadOS | The store of the platform and the issue tracker | The same two places | As the platform rules require |

**Confidential reports:** the repository carries a `SECURITY.md` with a confidential reporting channel. A security report never goes into the public issue tracker.

**What is not a channel:** a comment on the public demo, a message in a social network, a personal address of a member of the team. The project names no private address for support.

## 3. What a support answer contains

Every answer names the version of the profile (the commit under test), the device profile, the exact symptom, and the next step. An answer that asks for personal data is wrong: the profile stores its data on the device, and a support answer works with the synthetic boards of the pilot.

## 4. End of life of a profile

A delivery profile has three states:

| State | Meaning | What the user gets |
| --- | --- | --- |
| Supported | The profile is maintained, the security reports are answered and the defects of the profile are fixed. | Fixes and a clear end date for the support. |
| Maintenance | The profile runs as it is. Only defects that block the communication or that lose data are fixed. | The known limits, listed in the status document. |
| Ended | The profile is no longer maintained. It still starts, but no answer is given. | A notice in the profile itself and the last working version, published. |

**The rules:**

- A profile leaves `Supported` at the latest 24 months after its first release, and earlier when the delivery platform itself ends its support.
- A profile that leaves `Supported` moves to `Maintenance` for at least 12 months before it may end.
- When a profile ends, the last working version stays downloadable and the data format of the profile stays readable: the exchange format is documented and versioned, and the backup file of a profile keeps its name, its scope and its version.
- The data of a person is never taken away by an end of life: the profile stores its data on the device, the reset is a deliberate action of the person, and the backup file stays where the person put it.

**The current state:** the browser profile is in `Maintenance`. It is a pilot profile without a release, so the defects of the pilot are fixed, but no support promise beyond the repository is made (D-013, D-006).
