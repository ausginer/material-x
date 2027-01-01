# Notifications

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/foundations/content-design/notifications>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Notifications help people see information they need or want at the right time

Notifications should:

- Be about the user, not the product
- Be precise, timely, actionable, contextual, and relevant
- Give users easy controls to opt out
- Not be used to send unsolicited ads

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53k6lt-1.png?alt=media>) — 2048×800, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-1.png`

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Put important information at the top

Put the most important info at the beginning and make it easy to understand. People skim rather than read, often in an F shape. When it makes sense, try to move the most critical information to the front of sentences, rather than the end, where it may get overlooked or truncated.

<!-- m3-spec:cell {"share":1} -->

![Three notifications from Google apps that include the point of the notification in the header.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53kfhk-2.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-2.png`

**Do**

Prioritize the most important information

<!-- m3-spec:cell {"share":1} -->

![Three notifications from Google apps that include app names repeated in the header, instead of important information.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53kk0k-3.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-3.png`

**Don't**

Don't waste characters on app names, niceties, or unimportant information

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Tell users what they can do

If you’re prompting someone to take action, make that clear. CTAs should be concise, specific, and actionable. If you know what motivates people to take action, add it.

<!-- m3-spec:cell {"share":1} -->

![Two notifications from Google maps that include actionable information in the header.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53kq5j-4.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-4.png`

**Do**

Clearly guide the user to their next action

<!-- m3-spec:cell {"share":1} -->

![Two notifications from Google apps with non-actionable headers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53kvqx-5.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-5.png`

**Don't**

Don't bury next steps

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Make it relevant and personal

A notification shouldn’t be sent to everyone. The more you broaden the audience and the message for a notification, the more you risk being irrelevant. Consider user segments, in-app behavior, and personalized information to make sure notifications go to people who will benefit most from them.

<!-- m3-spec:cell {"share":1} -->

![A Google maps notification in Memphis, TN that’s personalized to the user’s location downtown.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53l2ot-6.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-6.png`

**Do**

Be specific to capture user attention

<!-- m3-spec:cell {"share":1} -->

![A Google maps notification in Memphis, TN that’s generic to the city, rather than the area.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53l86v-7.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-7.png`

**Don't**

Don’t be so generic as to lose value

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Avoid dynamic text

Dynamic text are words that are implemented by engineering to change based on the user or context, like adding a user’s campaign name to headline or “good afternoon” when users log in at certain times.  
Try not to use dynamic text in notifications. It often breaks character limits, especially in headlines when translated. Text that gets truncated in the headline will not expand, even in expandable notifications. If you must use dynamic text in the headline, try to pair it with no more than one additional word. Create a backup notification that fits the character count when your primary notification won’t.

<!-- m3-spec:cell {"share":1} -->

![Two notifications, one with dynamic text in the body, and the other with dynamic text in the header that’s formatted to always be short.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53lep9-8.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-8.png`

**Do**

Place dynamic text in the notification body, where there is more space. If you place dynamic text in the title, keep it very short.

<!-- m3-spec:cell {"share":1} -->

![Two notifications with dynamic text in the header that’s too long and truncates.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53lk9g-9.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-9.png`

**Don't**

Don’t place dynamic text in a long notification title

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Mind your characters

Stay within these suggested character counts so text doesn’t get cut off:

- Title: \<29 chars
- Collapsed body: \<40 chars
- Expanded body: \<80 chars; start with collapsed body and add to it
- Button: 1-2 buttons (1-2 words each)

There’s more room for text on later versions of Android, but these limits are still recommended to prevent truncation on smaller devices.

<!-- m3-spec:cell {"share":2} -->

![A short, relevant, and informative notification.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53ls3l-10.png?alt=media>) — 1352×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-10.png`

**Do**

Keep notifications short and information-dense

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### SMS messages

SMS helps users get messages when they might not have access to their Google Account. It’s used for important or urgent communication only.  
SMS breaks into multiple messages after a certain number of characters, resulting in increased costs. To avoid this, stick to the following character limits:

- Latin languages: \<160 characters
- Non-latin languages: \<134 characters

If translation is needed, let translators know about the character limits in the message description.

<!-- m3-spec:cell {"share":1} -->

![An SMS notification that’s brief and truncates sensitive information.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53lzfr-11.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-11.png`

**Do**

SMS messages should be brief and important

<!-- m3-spec:cell {"share":1} -->

![An SMS notification that’s too long with too many links.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53m528-12.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-12.png`

**Don't**

Don’t use full emails or website links for text length

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Emoji with caution

Use emoji sparingly. Many don’t translate and aren’t universally understood across cultures. Experiments show that face and hand gesture emoji perform better than generic emoji because they tell a better story. Emoji should enhance content, not replace it.  
Since it’s not clear to users whether emoji mean we’re sympathizing with them or attempting to project our feelings onto them, don’t use emoji to accentuate bad news. In experiments, there was a strong negative reaction to negative emoji, such as frowning face, anguished face, and weary face.  
Gen Z adds another cultural nuance to emoji by [inventing new meanings](https://www.textnow.com/blog/the-next-generation-of-emojis-gen-z-explained/) that go beyond the official or literal [definitions](https://emojipedia.org/).

<!-- m3-spec:cell {"share":1} -->

![A notification about coffee with a coffee emoji at the end of the header.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53mcby-13.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-13.png`

**Do**

Use emoji only to enhance a message

<!-- m3-spec:cell {"share":1} -->

![A notification about high traffic volume on a route to work that uses upset emoji. A notification about coffee that substitutes a coffee emoji for the word “coffee.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53mhmr-14.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-14.png`

**Don't**

Don’t add negative emotions to a message. Don’t replace words with emoji.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Don’t overdo delight

What seems funny or cute may not come across that way. When vying for limited user attention, be useful. Don’t focus on delight: delicately added and tested polish can better support Google’s brand.

<!-- m3-spec:cell {"share":1} -->

![A notification that’s short and effective](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53mqhm-15.png?alt=media>) — 656×598, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-15.png`

**Do**

Prioritize straightforward and useful messages

<!-- m3-spec:cell {"share":1} -->

![A notification that’s meant to be funny, but comes across as creepy where the application calls the user “human.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53mx58-16.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-16.png`

**Don't**

Jokes aren’t appropriate for notifications

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Be day-specific

Use the days of the week. Don’t use “today,” “tomorrow,” “tonight,” or similar words. About 20% of users don’t see notifications on the day they’re sent, so “tomorrow” might be read when it’s “today” for the user.  
An exception is when a notification auto-dismisses at a specific timestamp.

<!-- m3-spec:cell {"share":1} -->

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53n553-17.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-17.png`

**Do**

Specify the day of the week so that it makes sense if someone reads it the following day

<!-- m3-spec:cell {"share":1} -->

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53nb80-18.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-18.png`

**Don't**

Don’t use relative terms like “today” or “tomorrow”

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Don’t interrupt the flow

If you have notifications or emails related to the onboarding process, make sure they don’t trigger during onboarding.

<!-- m3-spec:cell {"share":2} -->

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53nkf2-19.png?alt=media>) — 1352×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-19.png`

**Don't**

Don't prompt the user with a notification or email that might interrupt an important moment

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Don’t name the product (again)

An app’s name or logo is already included in a notification’s design. Use the limited space for other information.

<!-- m3-spec:cell {"share":1} -->

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53ntem-20.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-20.png`

**Do**

Use the available space for useful information

<!-- m3-spec:cell {"share":1} -->

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53nz6w-21.png?alt=media>) — 656×600, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-21.png`

**Don't**

Don’t waste space repeating information that is already included by the OS

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Opting in and out

Give users a way to opt-out of notifications in context. If you don’t, they’ll have to dig into settings and may get frustrated. If you do offer opt-outs or opt-ins, make it clear what benefit the user is getting or losing.

<!-- m3-spec:cell {"share":2} -->

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw53o6jr-22.png?alt=media>) — 1352×1022, `just m3-spec-images foundations/content-design/notifications` → `.m3-spec-cache/images/foundations/content-design/notifications/tab-1-22.png`

**Do**

Make it easy for users to start or stop receiving notifications

<!-- /m3-spec:row -->
