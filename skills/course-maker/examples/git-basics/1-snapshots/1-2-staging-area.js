(function () {
  var step = MA.step, aside = MA.aside, table = MA.table, code = MA.code, c = MA.c;
  function seq() { return [].slice.call(arguments).map(c).join(", then "); }
  MA.lesson("staging-area", {
    intro:
      '<p class="lead">The staging area is a waiting room between your files and your next commit.</p>' +
      '<p>Suppose you fix a typo in one file and, in the same hour, start a long change in another. You want the typo fix saved now and the long change saved later, as separate commits. A commit that took every edit in the folder could not do that. So Git lets you build the next commit first: you choose which changes go into it, and only then you commit.</p>' +
      table(["Place", "What it holds", "How things get there"], [
        ["Your folder", "The files as you edit them", "You edit"],
        ["Staging area", "The changes chosen for the next commit", c("git add")],
        ["Repository", "The commits", c("git commit")]
      ]) +
      '<p>In this lesson you stage some changes and not others, read what <code>git status</code> says about each place, and see what happens when you edit a file after staging it.</p>',
    kps: [
      {
        title: "Staging some changes and not others",
        lead: "A commit holds what is staged, and nothing else.",
        key: ["what-a-commit-is"],
        work:
          '<p class="problem">Ana has edited two files in her trip repository, <code>plan.txt</code> and <code>packing.txt</code>. Only the change to the plan belongs in the next commit. How does she commit just that?</p>' +
          step(1, "See where the changes are",
            code('$ git status\nOn branch main\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   packing.txt\n\tmodified:   plan.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")') +
            '<p>Both files are modified, and neither is staged. If she committed now, Git would find nothing chosen.</p>') +
          step(2, "Stage the file that belongs",
            code('$ git add plan.txt\n$ git status\nOn branch main\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tmodified:   plan.txt\n\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   packing.txt\n') +
            '<p><code>git add</code> copies the current contents of the file into the staging area. Now <code>plan.txt</code> is under <i>Changes to be committed</i> and <code>packing.txt</code> is still waiting. To stage several files at once, name them all, or write <code>git add .</code> to stage every change in the current folder.</p>') +
          step(3, "Commit what is staged",
            code('$ git commit -m "Add tickets to plan"\n[main 13186fb] Add tickets to plan\n 1 file changed, 1 insertion(+)\n\n$ git status\nOn branch main\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   packing.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")') +
            '<p>The commit holds one file. <code>packing.txt</code> is still modified in the folder, ready for a commit of its own.</p>') +
          '<p class="answer">Answer: <mark>git add plan.txt, then git commit -m "Add tickets to plan"; the change to packing.txt stays out</mark></p>' +
          aside("Watch out", 'A commit takes what is staged, not what is in the folder. A modified file that was never staged is left behind, and the folder still shows it as modified afterwards.'),
        questions: [
          {
            stem: '<p>Kai edited <code>a.txt</code> and <code>b.txt</code>. He ran <code>git add a.txt</code> and then <code>git commit -m "Update a"</code>.</p><p class="ask">Which statement is true afterwards?</p>',
            opts: [
              'Both changes are in the commit.',
              'Only the change to <code>b.txt</code> is in the commit.',
              'The change to <code>b.txt</code> has been thrown away.',
              'The commit failed, because <code>b.txt</code> was not staged.',
              'The commit holds the change to <code>a.txt</code>, and the change to <code>b.txt</code> waits in the folder.'
            ],
            ans: 4,
            sol: [
              'Staging chose <code>a.txt</code>, and nothing chose <code>b.txt</code>.',
              'The commit holds what is staged: the change to <code>a.txt</code>.',
              'The edit to <code>b.txt</code> is still in the folder, modified and not committed.'
            ],
            end: 'The commit holds the change to a.txt, and the change to b.txt waits in the folder.',
            trap: 'Option A believes a commit takes every edit in the folder. Option B takes the wrong file. Option C believes an unstaged change is lost, but it stays in the folder. Option D thinks an unstaged file makes the commit fail; it is simply left out.'
          },
          {
            stem: '<p>Hana wants the current contents of <code>notes.txt</code> to be part of her next commit.</p><p class="ask">Which command puts them into the staging area?</p>',
            opts: [
              c('git commit -m "notes.txt"'),
              c('git log notes.txt'),
              c('git add notes.txt'),
              c('git status notes.txt'),
              c('git save notes.txt')
            ],
            ans: 2,
            sol: [
              'Choosing changes for the next commit is what <code>git add</code> does.',
              '<code>git commit</code> saves what is already staged, <code>git log</code> and <code>git status</code> only show information, and <code>git save</code> is not a Git command.'
            ],
            end: 'The command is git add notes.txt.',
            trap: 'Option A uses the file name as a message, which stages nothing. Options B and D only read information. Option E is not a Git command.'
          },
          {
            stem: '<p>Before a commit, Ivo\'s <code>git status</code> printed:</p>' +
              code('On branch main\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tmodified:   a.txt\n\tnew file:   c.txt\n\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   b.txt\n') +
              '<p>He then ran <code>git commit -m "Save"</code>.</p><p class="ask">Which files does the new commit hold?</p>',
            opts: [
              '<code>a.txt</code> and <code>c.txt</code>',
              '<code>b.txt</code> only',
              '<code>a.txt</code>, <code>b.txt</code> and <code>c.txt</code>',
              '<code>a.txt</code> only',
              '<code>b.txt</code> and <code>c.txt</code>'
            ],
            ans: 0,
            sol: [
              'The commit holds what is under <i>Changes to be committed</i>.',
              'That is <code>a.txt</code> (modified) and <code>c.txt</code> (a new file).',
              '<code>b.txt</code> is under <i>Changes not staged for commit</i>, so it stays out.'
            ],
            end: 'The commit holds a.txt and c.txt.',
            trap: 'Option B and option E take the unstaged file for part of the commit. Option C believes the commit takes all three. Option D forgets that a new file can be staged as well.'
          },
          {
            stem: '<p>Sol has changed <code>a.txt</code>, <code>b.txt</code> and <code>c.txt</code>. The changes to <code>a.txt</code> and <code>c.txt</code> belong together. The change to <code>b.txt</code> does not.</p><p class="ask">Which commands save only the first two in one commit?</p>',
            opts: [
              seq('git add b.txt', 'git commit -m "Update"'),
              seq('git commit -m "Update"', 'git add a.txt c.txt'),
              seq('git add .', 'git commit -m "Update"'),
              seq('git add a.txt c.txt', 'git commit -m "Update"'),
              seq('git add a.txt', 'git commit -m "Update"')
            ],
            ans: 3,
            sol: [
              'The two files that belong together must be staged: <code>git add a.txt c.txt</code>.',
              'The commit then holds exactly those two.',
              '<code>b.txt</code> is never staged, so it stays out.'
            ],
            end: 'He stages a.txt and c.txt, then commits.',
            trap: 'Option A stages the wrong file. Option B commits before anything is staged, so the commit finds nothing. Option C stages the whole folder, including <code>b.txt</code>. Option E leaves <code>c.txt</code> out.'
          },
          {
            stem: '<p>Ben changed three files while fixing one problem, and all three changes belong in one commit.</p><p class="ask">Which command stages every change in the current folder at once?</p>',
            opts: [
              c('git add'),
              c('git add .'),
              c('git status .'),
              c('git log .'),
              c('git commit -m "fix"')
            ],
            ans: 1,
            sol: [
              '<code>git add .</code> stages every change in the current folder, new files included.',
              '<code>git add</code> with nothing after it stages nothing: Git prints <code>Nothing specified, nothing added.</code>',
              '<code>git status</code> and <code>git log</code> only show information, and <code>git commit</code> saves what is already staged.'
            ],
            end: 'The command is git add .',
            trap: 'Option A looks like a shorter form, but without a file or a dot it adds nothing. Options C and D only show information. Option E commits what is staged, and at that point nothing is.'
          }
        ]
      },
      {
        title: "Reading git status",
        lead: "One command shows what is staged, what is not, and what Git has never seen.",
        key: ["what-a-commit-is"],
        work:
          '<p class="problem">Ana runs <code>git status</code> in her trip folder and gets the output below. What would the next commit hold, and where do the other files stand?</p>' +
          code('$ git status\nOn branch main\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tnew file:   beach.txt\n\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   packing.txt\n\tmodified:   plan.txt\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tmaps.txt\n') +
          step(1, "Changes to be committed",
            '<p>This is the staging area. The next commit would hold exactly these changes: here, the new file <code>beach.txt</code>. <i>New file</i> means that no commit has the file yet. To take a file out of the staging area, run <code>git restore --staged beach.txt</code>. The file keeps its contents in the folder.</p>') +
          step(2, "Changes not staged for commit",
            '<p>These files are already in a commit and have been edited since, but the edits are not chosen. <code>git add</code> would stage them. The other command in the hint, <code>git restore packing.txt</code>, throws the edit away and cannot be undone, because nothing has saved it.</p>') +
          step(3, "Untracked files",
            '<p>Git has never been told about <code>maps.txt</code>. A commit never includes an untracked file; <code>git add maps.txt</code> would stage it as a new file.</p>') +
          '<p class="answer">Answer: <mark>the next commit would hold only beach.txt; packing.txt and plan.txt are edited but not staged, and maps.txt is untracked</mark></p>' +
          aside("Watch out", 'A file is untracked until it has been added once. After that, edits to it show as <i>modified</i>, not as untracked.'),
        questions: [
          {
            stem: '<p>Lia ran <code>git status</code> in her menu folder:</p>' +
              code('On branch main\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tmodified:   menu.txt\n\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   drinks.txt\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tdessert.txt\n') +
              '<p class="ask">Which file\'s change would go into the next commit?</p>',
            opts: [
              '<code>menu.txt</code> only',
              '<code>drinks.txt</code> only',
              '<code>dessert.txt</code> only',
              '<code>menu.txt</code> and <code>drinks.txt</code>',
              'All three files'
            ],
            ans: 0,
            sol: [
              'The next commit holds what is under <i>Changes to be committed</i>.',
              'Only <code>menu.txt</code> is listed there.',
              '<code>drinks.txt</code> is edited but not staged, and <code>dessert.txt</code> is untracked.'
            ],
            end: 'The next commit would hold menu.txt only.',
            trap: 'Option B reads the second heading as the commit list. Option C takes the untracked file for part of it. Option D adds every file Git has already seen, and option E every file in the folder, but a commit holds only what is staged.'
          },
          {
            stem: '<p>Under <i>Changes not staged for commit</i>, Mo\'s <code>git status</code> lists <code>modified:   notes.txt</code>.</p><p class="ask">What does that line mean?</p>',
            opts: [
              'The file is new, and Git has never seen it.',
              'The edit to the file is staged and will go into the next commit.',
              'The file has been deleted from the folder.',
              'The file is in an earlier commit and has been edited since, and the edit is not staged.',
              'The edit was committed, but Git has not shown it in the log yet.'
            ],
            ans: 3,
            sol: [
              '<i>Modified</i> is used for a file that an earlier commit already holds.',
              'The heading <i>not staged</i> says the edit has not been chosen for the next commit.',
              '<code>git add notes.txt</code> would stage it.'
            ],
            end: 'The file is in an earlier commit and has been edited since, and the edit is not staged.',
            trap: 'Option A describes an untracked file. Option B confuses the two headings. Option C reads <i>modified</i> as removed; a deleted file is listed as <i>deleted</i>. Option E supposes a commit exists that the log does not show.'
          },
          {
            stem: '<p>Ivo ran <code>git add</code> on a brand new file, <code>new.txt</code>. Then he ran <code>git restore --staged new.txt</code>.</p><p class="ask">Where does <code>new.txt</code> appear in <code>git status</code> now?</p>',
            opts: [
              'Under <i>Changes to be committed</i>, as a new file.',
              'Under <i>Untracked files</i>.',
              'Under <i>Changes not staged for commit</i>, as modified.',
              'Nowhere, because the command deleted the file.',
              'Nowhere, because <code>git status</code> lists only committed files.'
            ],
            ans: 1,
            sol: [
              '<code>git restore --staged</code> takes a file out of the staging area and leaves its contents in the folder.',
              'The file is in no commit and not staged, so Git has never been told about it again.',
              'That is the state of an untracked file.'
            ],
            end: 'It appears under Untracked files, because no commit holds it and it is not staged.',
            trap: 'Option A forgets that the command unstaged it. Option C needs an earlier commit holding the file, which this file never had. Option D believes unstaging deletes the file, but the contents stay. Option E is wrong: <code>git status</code> also lists untracked files.'
          },
          {
            stem: '<p>Eva\'s <code>git status</code> printed:</p>' +
              code('On branch main\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tnew file:   ideas.txt\n\tmodified:   todo.txt\n\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   notes.txt\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tdraft.txt\n') +
              '<p>She ran <code>git commit -m "Save ideas"</code> and then <code>git status</code> again.</p><p class="ask">What does the second <code>git status</code> list?</p>',
            opts: [
              '<code>ideas.txt</code> and <code>todo.txt</code>, under <i>Changes to be committed</i>',
              'Nothing: <code>nothing to commit, working tree clean</code>',
              '<code>draft.txt</code>, as modified',
              '<code>notes.txt</code>, <code>todo.txt</code> and <code>draft.txt</code>, all as modified',
              '<code>notes.txt</code> under <i>Changes not staged for commit</i>, and <code>draft.txt</code> under <i>Untracked files</i>'
            ],
            ans: 4,
            sol: [
              'The commit took the two staged files, <code>ideas.txt</code> and <code>todo.txt</code>.',
              'Those are now in the commit and no longer listed.',
              'The two files that were not staged are unchanged: <code>notes.txt</code> is still modified and <code>draft.txt</code> is still untracked.'
            ],
            end: 'It lists notes.txt under Changes not staged for commit, and draft.txt under Untracked files.',
            trap: 'Option A lists the files that were just committed. Option B believes a commit saves everything. Option C calls the untracked file modified and forgets <code>notes.txt</code>. Option D lists <code>todo.txt</code>, which was just committed, and calls <code>draft.txt</code> modified.'
          },
          {
            stem: '<p>Dan made a repository and added one file. <code>git status</code> printed:</p>' +
              code('On branch main\n\nNo commits yet\n\nChanges to be committed:\n  (use "git rm --cached <file>..." to unstage)\n\tnew file:   notes.txt\n') +
              '<p class="ask">Why does Git say <i>new file</i> and not <i>modified</i>?</p>',
            opts: [
              'Because the file is empty.',
              'Because the file was created in the last hour.',
              'Because no commit holds the file yet.',
              'Because <code>git add</code> always marks files as new.',
              'Because the repository was created today.'
            ],
            ans: 2,
            sol: [
              '<i>Modified</i> means that an earlier commit holds the file and its contents have changed.',
              'This repository has no commits at all, so no commit holds <code>notes.txt</code>.',
              'So the staged change is the file appearing for the first time: a new file.'
            ],
            end: 'Git says new file because no commit holds the file yet.',
            trap: 'Options A, B and E invent a rule about the file or the repository. Option D claims every added file is called new, but a file that an earlier commit holds shows as modified.'
          }
        ]
      },
      {
        title: "Editing after staging",
        lead: "Staging takes a copy of the file as it is at that moment.",
        key: ["what-a-commit-is"],
        work:
          '<p class="problem">Ana stages <code>todo.txt</code> with the line <i>Call Sam</i> in it, and then adds the line <i>Buy stamps</i> before she commits. What does the commit hold, and how does she save the second line?</p>' +
          step(1, "Stage, then edit again",
            code('$ git add todo.txt\n$ git status\nOn branch main\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tmodified:   todo.txt\n\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   todo.txt\n') +
            '<p>The same file is in both lists. <code>git add</code> staged the file as it was at that moment, with <i>Call Sam</i>. The new line is an edit made after that, so it is not staged.</p>') +
          step(2, "Compare the two versions",
            '<p><code>git diff</code> shows what is in the folder but not staged. <code>git diff --staged</code> shows what is staged but not committed. A line that starts with <code>+</code> is a line added.</p>' +
            code('$ git diff\ndiff --git a/todo.txt b/todo.txt\nindex f132805..af409b8 100644\n--- a/todo.txt\n+++ b/todo.txt\n@@ -1,2 +1,3 @@\n Pay rent\n Call Sam\n+Buy stamps\n\n$ git diff --staged\ndiff --git a/todo.txt b/todo.txt\nindex 9268ef5..f132805 100644\n--- a/todo.txt\n+++ b/todo.txt\n@@ -1 +1,2 @@\n Pay rent\n+Call Sam')) +
          step(3, "Commit, then stage the rest",
            '<p>The commit takes the staged version only.</p>' +
            code('$ git commit -m "Add Call Sam"\n[main 5d320d0] Add Call Sam\n 1 file changed, 1 insertion(+)\n\n$ git status\nOn branch main\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   todo.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")') +
            '<p>The file is still modified, because of <i>Buy stamps</i>. To save it she stages the file again and makes a second commit: <code>git add todo.txt</code>, then <code>git commit -m "Add stamps"</code>. If she had run <code>git add todo.txt</code> again before the first commit, one commit would have held both lines.</p>') +
          '<p class="answer">Answer: <mark>the commit holds Call Sam but not Buy stamps; she stages the file again and commits a second time</mark></p>' +
          aside("Watch out", 'After a file has been staged, every new edit needs another <code>git add</code>. Running it once does not follow the file.'),
        questions: [
          {
            stem: '<p>Pia ran <code>git add a.txt</code> and then added another line to <code>a.txt</code>. She has not committed.</p><p class="ask">Where does <code>a.txt</code> appear in <code>git status</code>?</p>',
            opts: [
              'Only under <i>Changes to be committed</i>.',
              'Only under <i>Changes not staged for commit</i>.',
              'Under both of those headings.',
              'Under <i>Untracked files</i>.',
              'Nowhere, because the new edit cancels the staging.'
            ],
            ans: 2,
            sol: [
              'The staged version of the file, from the time of <code>git add</code>, is waiting for the commit.',
              'The new line is an edit that is not staged.',
              'So the file is under both headings, once for each version.'
            ],
            end: 'It appears under both of those headings, once for each version.',
            trap: 'Options A and B each see only one of the two versions. Option D is for files Git has never seen. Option E believes an edit cancels the staging, but the staged version stays.'
          },
          {
            stem: '<p>Quinn has staged some changes and wants to see exactly what the next commit would hold, compared with the last commit.</p><p class="ask">Which command shows that?</p>',
            opts: [
              c('git diff'),
              c('git log'),
              c('git status'),
              c('git add --show'),
              c('git diff --staged')
            ],
            ans: 4,
            sol: [
              '<code>git diff --staged</code> shows the staged changes, compared with the last commit.',
              '<code>git diff</code> alone shows edits that are not staged.',
              '<code>git status</code> lists the files but not the changed lines, and <code>git log</code> lists commits.'
            ],
            end: 'The command is git diff --staged.',
            trap: 'Option A shows the other side: edits that are not staged. Option C only lists file names. Option B lists commits. Option D is not a Git option.'
          },
          {
            stem: '<p>Sam ran two commands in his repository. <code>git diff</code> printed nothing. <code>git diff --staged</code> printed this:</p>' +
              code('diff --git a/list.txt b/list.txt\nindex 1a0de80..b7b9e7e 100644\n--- a/list.txt\n+++ b/list.txt\n@@ -1 +1,2 @@\n Call Sam\n+x') +
              '<p class="ask">What does this tell him?</p>',
            opts: [
              'He has not changed anything since the last commit.',
              'The line <i>x</i> has been committed already.',
              'The line <i>x</i> is in the folder but not staged.',
              'Every change he made is staged, and no edit is waiting outside the staging area.',
              'The commands do not work until after a commit.'
            ],
            ans: 3,
            sol: [
              '<code>git diff --staged</code> shows a change, the added line <i>x</i>, so something is staged.',
              '<code>git diff</code> shows edits that are not staged, and it printed nothing.',
              'So all of his changes are staged.'
            ],
            end: 'Every change he made is staged, and no edit is waiting outside the staging area.',
            trap: 'Option A reads the empty <code>git diff</code> and ignores the other command. Option B takes staged for committed. Option C swaps the two commands. Option E invents a rule.'
          },
          {
            stem: '<p>Pia\'s <code>list.txt</code> held <i>Call Sam</i> in the last commit. She added the line <i>Pay rent</i> and ran <code>git add list.txt</code>. Then she added the line <i>Buy stamps</i>. Then she ran <code>git commit -m "Update list"</code>.</p><p class="ask">What happens?</p>',
            opts: [
              'The commit holds <i>Pay rent</i> but not <i>Buy stamps</i>, and <code>git status</code> still lists <code>list.txt</code> as modified.',
              'The commit holds both new lines, and <code>git status</code> reports a clean folder.',
              'The commit holds <i>Buy stamps</i> but not <i>Pay rent</i>.',
              'The commit holds nothing, because the file changed after it was staged.',
              'The commit holds both new lines, but <code>git status</code> still lists <code>list.txt</code> as modified.'
            ],
            ans: 0,
            sol: [
              'The commit takes the version that was staged: the one with <i>Pay rent</i>.',
              '<i>Buy stamps</i> was added later and never staged, so it is not in the commit.',
              'The file in the folder differs from the new commit, so <code>git status</code> lists it as modified.'
            ],
            end: 'The commit holds Pay rent but not Buy stamps, and git status still lists list.txt as modified.',
            trap: 'Options B and E assume the commit reads the file in the folder. Option C picks the later edit instead of the staged one. Option D believes a later edit voids the staging.'
          },
          {
            stem: '<p>Pia has staged <code>a.txt</code>, and then added one more line to it. She wants a single commit that holds the file with both lines.</p><p class="ask">What should she run before <code>git commit</code>?</p>',
            opts: [
              c('git restore a.txt'),
              c('git add a.txt'),
              c('git restore --staged a.txt'),
              c('git init -b main'),
              c('git diff')
            ],
            ans: 1,
            sol: [
              'The staged copy lacks the new line.',
              '<code>git add a.txt</code> stages the file again, with both lines.',
              'The commit then holds both.'
            ],
            end: 'She should run git add a.txt before the commit.',
            trap: 'Option A throws away the new line. Option C takes the file out of the staging area, so the commit would miss it altogether. Option D has no use here, since the repository already exists. Option E only shows the difference.'
          }
        ]
      }
    ]
  });
})();
