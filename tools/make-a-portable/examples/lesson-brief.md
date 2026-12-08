# Worked example · Lesson Brief

**Source:** “Turn my lesson notes into a handout. Pull out a learning goal, three takeaways and one practice exercise. In my current tool, also upload the handout to my classroom.”

**Keep:** the handout structure and the user’s lesson notes as the source of truth.  
**Adapt:** return a Markdown handout instead of assuming a publishing integration.  
**Requires host support:** classroom upload. Leave it as a manual handoff; do not call a connector.

**Sample test:** “Lesson: compare a vague prompt with one that names the audience and expected output.” Pass if the result has one goal, exactly three takeaways and one practical exercise, with no claim that anything was uploaded.

**Missing-input test:** send only “make a handout.” Pass if the workflow requests the notes instead of inventing a lesson.
