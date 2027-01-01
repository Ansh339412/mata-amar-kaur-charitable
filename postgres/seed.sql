insert into public.trust_articles (kind,slug,title,topic,image,summary,body,published_at) values
('news','school-requests','What to include in a government school funding request','School funding','schools','A note for school heads and teachers preparing a classroom estimate for the trust in Dhanoa.','For a shared school requirement, begin with the number of children who use the resource. A request for classroom furniture is easier to understand if it states how many pupils attend the largest class and how many usable seats are available.

Separate repair costs from new purchases. A desk with a loose joint and a desk with a broken frame may call for different decisions. List the quantity, unit price and delivery cost for each option and identify any funding already available to the school.

Please include the name of a staff member who can answer questions about the estimate. If the request is for an individual learner, use the student assistance route to protect the family’s privacy.','2026-12-31T09:00:00+05:30'),
('news','private-enquiries','A private way to ask for help with education costs','Student assistance','students','Families can explain an upcoming expense without sharing a child’s documents in a public group.','A fee deadline, a change in uniform or a new book list can put pressure on a household at the start of a term. A family approaching the trust can begin with three details. What is needed, when is it due and how much is still outstanding?

A teacher or relative may help write the enquiry with the family’s permission. Please use an adult’s contact address and keep the first message free of identity numbers, photographs and school records.

If only part of the cost remains, mention that amount. This helps the trust understand the immediate need. Each enquiry depends on the resources available.','2026-12-31T09:00:00+05:30'),
('news','planting-sites','Water access matters when proposing a plantation site','Tree planting','trees','Residents suggesting land for trees should identify who manages the site and who can water it during holidays.','A suitable site needs room for a tree to mature. Please describe nearby walls, paths, entrances and overhead lines when suggesting a location in Dhanoa. Confirm who manages the land and whether the proposal has their agreement.

On school grounds, access can change once classes finish for the summer. Identify who can open the gate and where volunteers can collect water. A smaller group of trees near a dependable supply may be more manageable than a long row along a distant boundary.

Site suggestions can be sent through the contact page. Please wait for an agreed plan before buying or delivering saplings.','2026-12-31T09:00:00+05:30'),
('blog','school-costs','The school costs that arrive together','Education','students','A book list, transport and a replacement uniform can fall due in the same week. How can a family explain what it needs first?','A uniform can fit in March and be too small by the time classes resume. A new set of books may be due on the same day as a transport payment. For a family managing a tight weekly budget, the difficulty is often the timing.

Write down the date each expense is due. Next to the book list, mark the titles that can be borrowed from an older student after checking the edition with a teacher. Ask which items will be used in the first week. That conversation can change the order in which a family needs to spend.

When a school or a trust can help with one item, it matters which item comes first. A student with books at home may still miss class if the transport payment falls short. Ask the family what would make attendance possible tomorrow.

A useful request can be short. State the class level, the expense, the amount still needed and the date. Leave the student’s name out of any public discussion.','2026-12-31T09:00:00+05:30'),
('blog','summer-care','Who waters a school tree when the gates close?','Environment','trees','A planting plan needs to cover the quiet weeks of the school calendar as carefully as planting day.','On a school day, someone passing a young tree can spot a fallen guard or a dry patch of soil. During the holidays the same corner of the schoolyard can go unseen for weeks.

Before choosing a planting spot, walk from the nearest tap with an empty bucket. Notice the stairs, locked gates and length of the path. Picture making that trip repeatedly with water. The walk can tell an organiser more about the right number of trees than the length of the boundary wall.

Agree who will visit, who will take over during an absence and how to report damage. Give each tree a simple location such as the library steps or the far end of the playground.

When classes resume, visit the same places. Count the trees still growing, note where care was difficult and use that record to choose the next site.','2026-12-31T09:00:00+05:30'),
('blog','neighbour','Helping a neighbour without telling their story for them','Family welfare','relief','How to offer practical help while leaving decisions about privacy with the person who needs support.','When a household runs short of essentials, a well-meaning neighbour may think of sending a message to a large group. Once that message travels, the family has little control over where their name or photograph appears.

Start with a private conversation. Ask whether an introduction would be welcome or whether they would prefer the trust’s contact details. Someone may want help writing an enquiry but wish to receive the reply themselves.

If they ask you to make contact, agree on the words first. A request for groceries can describe the immediate shortfall and the village without recounting the circumstances behind it.

Afterwards, ask whether a follow-up would be useful. Accept the answer even if it means stepping back. The family decides what happens next.','2026-12-31T09:00:00+05:30')
on conflict (kind,slug) do nothing;
