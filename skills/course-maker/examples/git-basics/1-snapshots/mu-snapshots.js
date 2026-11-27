(function () {
  var code = MA.code, c = MA.c;
  function seq() { return [].slice.call(arguments).map(c).join(", then "); }
  var T = ["what-a-commit-is", "staging-area"];
  MA.mixed("u-snapshots", {
    questions: [
      {
        topics: T,
        stem: '<p>Ola\'s folder holds <code>day1.txt</code> and <code>day2.txt</code>. He runs these commands in order, and then <code>git log --oneline</code> and <code>git status</code>:</p>' +
          code('git init -b main\ngit add day1.txt\ngit commit -m "Day one"') +
          '<p class="ask">Which statement is true?</p>',
        opts: [
          'The log lists two commits, one for each file, and <code>git status</code> is clean.',
          'The log lists one commit, and <code>git status</code> says <code>nothing to commit, working tree clean</code>.',
          'The log lists one commit, and <code>git status</code> lists <code>day2.txt</code> as modified.',
          'The log lists one commit, <i>Day one</i>, and <code>git status</code> lists <code>day2.txt</code> as untracked.',
          'The log is empty, because <code>day2.txt</code> was not added.'
        ],
        ans: 3,
        sol: [
          '<code>git add day1.txt</code> staged only that file, and the commit holds what is staged.',
          'So the log has one commit, <i>Day one</i>, and it is the first commit of the repository.',
          '<code>day2.txt</code> was never added. No commit holds it, so Git lists it as untracked, not as modified.',
          'The tree is therefore not clean.'
        ],
        end: 'The log lists one commit, Day one, and git status lists day2.txt as untracked.',
        trap: 'Option A makes a commit for each file. Option B believes a commit takes every file in the folder. Option C calls <code>day2.txt</code> modified, but modified is for files that an earlier commit holds. Option E believes an unstaged file blocks the commit.'
      },
      {
        topics: T,
        stem: '<p>In a new repository, Mia creates <code>x.txt</code> and <code>y.txt</code>, and runs <code>git add x.txt</code> and <code>git commit -m "X"</code>. Then she creates <code>z.txt</code> and runs <code>git add .</code> and <code>git commit -m "YZ"</code>.</p><p class="ask">Which files does each commit hold?</p>',
        opts: [
          '<i>X</i> holds <code>x.txt</code> and <code>y.txt</code>; <i>YZ</i> holds <code>z.txt</code>.',
          '<i>X</i> holds <code>x.txt</code>; <i>YZ</i> holds <code>y.txt</code> and <code>z.txt</code>.',
          '<i>X</i> holds <code>x.txt</code>; <i>YZ</i> holds <code>z.txt</code>, and <code>y.txt</code> is still untracked.',
          'Both commits hold all three files.',
          '<i>X</i> holds <code>x.txt</code>; <i>YZ</i> holds <code>y.txt</code> only, because <code>z.txt</code> was created after the first commit.'
        ],
        ans: 1,
        sol: [
          'The first commit holds what was staged: <code>x.txt</code> only.',
          '<code>y.txt</code> stayed untracked after that commit.',
          '<code>git add .</code> then stages every change in the folder: the untracked <code>y.txt</code> and the new <code>z.txt</code>.',
          'The second commit holds those two files.'
        ],
        end: 'X holds x.txt; YZ holds y.txt and z.txt.',
        trap: 'Option A believes the first commit took both files that existed. Option C forgets that <code>git add .</code> stages untracked files too. Option D believes each commit holds every file that exists. Option E leaves out the file that was created later, but it was staged with the dot.'
      },
      {
        topics: T,
        stem: '<p>In a repository whose first commit holds <code>a.txt</code>, Ana added a line to <code>a.txt</code> and created a new file <code>b.txt</code> with two lines. She ran <code>git add .</code> and <code>git commit -m "Update a, add b"</code>. Git printed:</p>' +
          code('[main 8a9e828] Update a, add b\n 2 files changed, 3 insertions(+)\n create mode 100644 b.txt') +
          '<p class="ask">What does the output tell her about the two files?</p>',
        opts: [
          'Both files were new, because two files changed.',
          'Neither file was new, because only one <code>create mode</code> line is listed.',
          'It is the first commit of the repository, because it lists a new file.',
          '<code>a.txt</code> is the new file, and <code>b.txt</code> was already in an earlier commit.',
          '<code>b.txt</code> is new to the repository, and <code>a.txt</code> was already in an earlier commit.'
        ],
        ans: 4,
        sol: [
          '<code>2 files changed</code> counts the files in the commit, new or not.',
          'A <code>create mode</code> line appears only for a file that no earlier commit held. Here it names <code>b.txt</code>.',
          '<code>a.txt</code> has no such line, so an earlier commit already held it.',
          'The first commit of a repository would show <code>(root-commit)</code>, and this one does not.'
        ],
        end: 'b.txt is new to the repository, and a.txt was already in an earlier commit.',
        trap: 'Option A reads the count of files as a count of new files. Option B reads the missing line as meaning none is new. Option C ignores the missing <code>(root-commit)</code>. Option D swaps the two files.'
      },
      {
        topics: T,
        stem: '<p>Ivo has a new repository with no commits. <code>git status</code> prints:</p>' +
          code('On branch main\n\nNo commits yet\n\nChanges to be committed:\n  (use "git rm --cached <file>..." to unstage)\n\tnew file:   a.txt\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tb.txt\n') +
          '<p>He runs <code>git commit -m "Start"</code> and then <code>git status</code>.</p><p class="ask">What does he see?</p>',
        opts: [
          'A first-commit line with <code>(root-commit)</code> and <code>1 file changed</code>; then <code>git status</code> lists <code>b.txt</code> as untracked.',
          'A commit line with <code>2 files changed</code>; then <code>git status</code> is clean.',
          'The message <code>nothing to commit</code>, because there are no commits yet.',
          'A commit line with no <code>(root-commit)</code>; then <code>git status</code> lists <code>a.txt</code> as modified.',
          'A first-commit line with <code>(root-commit)</code>; then <code>git status</code> lists <code>a.txt</code> as a new file and <code>b.txt</code> as untracked.'
        ],
        ans: 0,
        sol: [
          '<code>a.txt</code> is staged, so the commit holds it. It is the first commit, so the line shows <code>(root-commit)</code>.',
          '<code>b.txt</code> is untracked and was not staged, so only 1 file changed.',
          'After the commit, <code>a.txt</code> matches the commit and is no longer listed.',
          '<code>b.txt</code> is still untracked.'
        ],
        end: 'He sees a first-commit line with (root-commit) and 1 file changed; then git status lists b.txt as untracked.',
        trap: 'Option B believes a commit takes every file. Option C believes that a repository with no commits cannot be committed to, but a staged file is enough. Option D forgets that this is the first commit. Option E lists <code>a.txt</code> after it has been committed.'
      },
      {
        topics: T,
        stem: '<p>Sam staged an edit to <code>a.txt</code> and ran <code>git commit</code> with no <code>-m</code>. A text editor opened, and he closed it without typing anything. Git printed <code>Aborting commit due to empty commit message.</code></p><p class="ask">What is the state now?</p>',
        opts: [
          'A commit was made, with an empty message.',
          'No commit was made, and the edit is no longer staged.',
          'No commit was made, and the edit to <code>a.txt</code> is still staged.',
          'No commit was made, and the edit to <code>a.txt</code> has been thrown away.',
          'A commit was made, with the message <i>Aborting</i>.'
        ],
        ans: 2,
        sol: [
          'A commit needs a message, and an empty message cancels it.',
          'Nothing was saved, so the log has no new commit.',
          'Cancelling does not touch the staging area, so the edit is still listed under <i>Changes to be committed</i>.',
          'He can run <code>git commit -m "..."</code> to finish.'
        ],
        end: 'No commit was made, and the edit to a.txt is still staged.',
        trap: 'Options A and E suppose that Git commits anyway. Option B believes that cancelling unstages the file, and option D that it discards the edit. Neither happens: the commit is simply not made.'
      },
      {
        topics: T,
        stem: '<p>Lia ran <code>git add .</code>, and now <code>a.txt</code> (modified) and the new file <code>secrets.txt</code> are both staged. She wants <code>a.txt</code> in the next commit, and <code>secrets.txt</code> kept out and left in her folder.</p><p class="ask">Which commands do that?</p>',
        opts: [
          seq('git restore secrets.txt', 'git commit -m "Update a"'),
          seq('git commit -m "Update a"', 'git restore --staged secrets.txt'),
          seq('git add secrets.txt', 'git commit -m "Update a"'),
          seq('git restore --staged secrets.txt', 'git commit -m "Update a"'),
          seq('git restore --staged a.txt', 'git commit -m "Update a"')
        ],
        ans: 3,
        sol: [
          '<code>git restore --staged secrets.txt</code> takes the file out of the staging area and leaves it in the folder.',
          'The commit then holds what is still staged: <code>a.txt</code>.',
          '<code>git restore secrets.txt</code> without <code>--staged</code> does not unstage anything, so the file would be committed.',
          'Committing first is too late: the commit already holds <code>secrets.txt</code>.'
        ],
        end: 'She unstages secrets.txt with git restore --staged, then commits.',
        trap: 'Option A does not change what is staged. Option B unstages after the commit has already taken the file. Option C stages the file that she wants to keep out. Option E unstages the wrong file, so the commit would hold only <code>secrets.txt</code>.'
      },
      {
        topics: T,
        stem: '<p>Nia has staged changes to <code>a.txt</code> and <code>b.txt</code>:</p>' +
          code('$ git diff --staged\ndiff --git a/a.txt b/a.txt\nindex 5626abf..4cb29ea 100644\n--- a/a.txt\n+++ b/a.txt\n@@ -1 +1,3 @@\n one\n+two\n+three\ndiff --git a/b.txt b/b.txt\nindex 5626abf..814f4a4 100644\n--- a/b.txt\n+++ b/b.txt\n@@ -1 +1,2 @@\n one\n+two') +
          '<p>She runs <code>git commit -m "More lines"</code>. The first line of the output is <code>[main 814de6d] More lines</code>.</p><p class="ask">What is the second line?</p>',
        opts: [
          '2 files changed, 3 insertions(+)',
          '2 files changed, 2 insertions(+)',
          '1 file changed, 3 insertions(+)',
          '3 files changed, 3 insertions(+)',
          '2 files changed, 3 insertions(+), 1 deletion(-)'
        ],
        ans: 0,
        sol: [
          'The staged diff has two files, <code>a.txt</code> and <code>b.txt</code>: <code>2 files changed</code>.',
          'Lines that start with <code>+</code> are added. <code>a.txt</code> gains two lines and <code>b.txt</code> gains one.',
          'That is 3 insertions, and no line is removed, so there is no deletion part.'
        ],
        end: 'The second line is 2 files changed, 3 insertions(+).',
        trap: 'Option B counts one line less. Option C counts only one file. Option D invents a third file. Option E invents a deletion; no line of the diff starts with <code>-</code>.'
      },
      {
        topics: T,
        stem: '<p>Eli added <i>Call Sam</i> to <code>todo.txt</code> and ran <code>git add todo.txt</code>. Then he added <i>Buy stamps</i>. He ran <code>git diff</code>, then <code>git diff --staged</code>:</p>' +
          code('$ git diff\n@@ -1,2 +1,3 @@\n Pay rent\n Call Sam\n+Buy stamps\n\n$ git diff --staged\n@@ -1 +1,2 @@\n Pay rent\n+Call Sam') +
          '<p>(The header lines are left out.) He then ran <code>git commit -m "Add Call Sam"</code> and <code>git diff</code> again.</p><p class="ask">Which statement is true?</p>',
        opts: [
          'The commit holds both lines, and <code>git diff</code> prints nothing.',
          'The commit holds <i>Buy stamps</i> only, and <code>git diff</code> prints <code>+Call Sam</code>.',
          'No commit is made, because the file is in both lists.',
          'The commit holds <i>Call Sam</i>, and <code>git diff</code> prints nothing.',
          'The commit holds <i>Call Sam</i> but not <i>Buy stamps</i>, and <code>git diff</code> still prints <code>+Buy stamps</code>.'
        ],
        ans: 4,
        sol: [
          '<code>git diff --staged</code> shows what the commit will take: the line <i>Call Sam</i>.',
          '<code>git diff</code> shows <i>Buy stamps</i>, an edit that is not staged.',
          'The commit holds only the staged line.',
          'The folder still differs from the new last commit by the line <i>Buy stamps</i>, so <code>git diff</code> prints it again.'
        ],
        end: 'The commit holds Call Sam but not Buy stamps, and git diff still prints +Buy stamps.',
        trap: 'Option A believes the commit takes the folder. Option B swaps the two lines. Option C believes a file in both lists blocks the commit. Option D forgets the edit that was never staged.'
      },
      {
        topics: T,
        stem: '<p>Ben committed <i>Add title</i>, <i>Add text</i> and <i>Add images</i>. Then he edited <code>page.txt</code>, staged it and committed <i>Fix typo</i>. He edited it again, staged it and committed <i>Add footer</i>. Now:</p>' +
          code('$ git log --oneline\n998fc88 (HEAD -> main) Add footer\ne367303 Fix typo\n1797e7e Add images\n0d80ba9 Add text\n36a07e9 Add title') +
          '<p class="ask">Which commits are the parents of <i>Add footer</i> and of <i>Fix typo</i>?</p>',
        opts: [
          '<i>Add footer</i> has <i>Fix typo</i> as its parent, and <i>Fix typo</i> has <i>Add text</i>.',
          '<i>Add footer</i> has <i>Fix typo</i> as its parent, and <i>Fix typo</i> has <i>Add images</i>.',
          '<i>Add footer</i> has <i>Add images</i> as its parent, and <i>Fix typo</i> has <i>Add footer</i>.',
          '<i>Add footer</i> has <i>Add title</i> as its parent, and <i>Fix typo</i> has <i>Add footer</i>.',
          '<i>Add footer</i> has no parent, and <i>Fix typo</i> has <i>Add images</i>.'
        ],
        ans: 1,
        sol: [
          'The parent of a commit is the commit made just before it.',
          'The log is newest first, so the parent is the line just below.',
          'Below <i>Add footer</i> is <i>Fix typo</i>.',
          'Below <i>Fix typo</i> is <i>Add images</i>.'
        ],
        end: 'Add footer has Fix typo as its parent, and Fix typo has Add images.',
        trap: 'Option A skips a line. Options C and D reverse the order of the two new commits, as if the newest were the oldest. Option E gives the newest commit no parent, but only the first commit has none.'
      },
      {
        topics: T,
        stem: '<p>Before a commit, Eva\'s <code>git status</code> printed:</p>' +
          code('On branch main\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tnew file:   ideas.txt\n\tmodified:   todo.txt\n\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   notes.txt\n\tmodified:   todo.txt\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tdraft.txt\n') +
          '<p>She ran <code>git commit -m "Save"</code>, and then <code>git status</code>.</p><p class="ask">Which statement is true?</p>',
        opts: [
          'The commit holds <code>ideas.txt</code> and <code>todo.txt</code> as they are in the folder, so <code>git status</code> lists only <code>draft.txt</code>.',
          'The commit holds <code>ideas.txt</code>, <code>todo.txt</code> and <code>notes.txt</code>, and <code>git status</code> lists <code>draft.txt</code>.',
          'The commit holds <code>ideas.txt</code> and the staged version of <code>todo.txt</code>. <code>git status</code> still lists <code>notes.txt</code> and <code>todo.txt</code> as modified, and <code>draft.txt</code> as untracked.',
          'The commit holds only <code>ideas.txt</code>, because <code>todo.txt</code> is in both lists.',
          'The commit holds <code>ideas.txt</code> and the staged version of <code>todo.txt</code>. <code>git status</code> lists only <code>notes.txt</code> and <code>draft.txt</code>.'
        ],
        ans: 2,
        sol: [
          'The commit holds what is under <i>Changes to be committed</i>: the new <code>ideas.txt</code> and the staged version of <code>todo.txt</code>.',
          '<code>todo.txt</code> is also under <i>Changes not staged</i>: it was edited again after staging, and that edit is not in the commit.',
          'So after the commit, <code>todo.txt</code> still differs from the last commit and is listed as modified.',
          '<code>notes.txt</code> was never staged and stays modified, and <code>draft.txt</code> stays untracked.'
        ],
        end: 'The commit holds ideas.txt and the staged version of todo.txt; git status still lists notes.txt and todo.txt as modified, and draft.txt as untracked.',
        trap: 'Option A believes the commit reads the folder. Option B adds the unstaged file. Option D drops <code>todo.txt</code> because it is in both lists, but its staged version is committed. Option E forgets that the later edit to <code>todo.txt</code> remains.'
      },
      {
        topics: T,
        stem: '<p>The first commit of Kim\'s repository, <i>Start</i>, holds <code>a.txt</code> with the text <i>A1</i>. Then she does these things in order:</p>' +
          code('create b.txt with the text B1\nedit a.txt to hold A2\ngit add a.txt\ngit commit -m "One"\ngit add b.txt\nedit b.txt to hold B2\ngit commit -m "Two"\ngit status') +
          '<p class="ask">Which statement describes the result?</p>',
        opts: [
          'The log lists <i>Two</i>, <i>One</i> and <i>Start</i>. <i>Two</i> holds <code>b.txt</code> as <i>B2</i>, and <code>git status</code> is clean.',
          'The log lists <i>One</i> and <i>Start</i>. <i>Two</i> failed, because <code>b.txt</code> changed after it was staged.',
          'The log lists <i>Two</i>, <i>One</i> and <i>Start</i>. <i>One</i> holds <code>a.txt</code> as <i>A2</i> and <code>b.txt</code> as <i>B1</i>.',
          'The log lists <i>Two</i>, <i>One</i> and <i>Start</i>. <i>One</i> holds <code>a.txt</code> as <i>A2</i>, <i>Two</i> holds <code>b.txt</code> as <i>B2</i>, and <code>git status</code> is clean.',
          'The log lists <i>Two</i>, <i>One</i> and <i>Start</i>. <i>One</i> holds <code>a.txt</code> as <i>A2</i>, <i>Two</i> holds <code>b.txt</code> as <i>B1</i>, and <code>git status</code> lists <code>b.txt</code> as modified.'
        ],
        ans: 4,
        sol: [
          '<i>One</i> is made right after <code>git add a.txt</code>, so it holds only <code>a.txt</code>, as <i>A2</i>. <code>b.txt</code> was not staged yet.',
          '<code>git add b.txt</code> stages <code>b.txt</code> as <i>B1</i>, a new file.',
          'The edit to <i>B2</i> comes after that, so it is not staged. <i>Two</i> holds <i>B1</i>.',
          'The folder has <i>B2</i>, which differs from the last commit, so <code>git status</code> lists <code>b.txt</code> as modified.'
        ],
        end: 'The log lists Two, One and Start; One holds a.txt as A2, Two holds b.txt as B1, and git status lists b.txt as modified.',
        trap: 'Option A believes the commit takes the folder. Option B believes a later edit makes the commit fail. Option C puts <code>b.txt</code> into the first commit although it was not staged. Option D has the first part right but the commit would hold <i>B1</i>, not <i>B2</i>, and the status would not be clean.'
      },
      {
        topics: T,
        stem: '<p>The first commit, <i>Start</i>, holds <code>a.txt</code> as <i>A1</i>. Then Dan does these things in order:</p>' +
          code('edit a.txt to hold A2\ncreate b.txt and c.txt\ngit add .\ngit restore --staged c.txt\ngit commit -m "One"\ngit add c.txt\ngit commit -m "Two"\ngit commit -m "Three"') +
          '<p class="ask">Which statement describes the result?</p>',
        opts: [
          'The log lists <i>Two</i>, <i>One</i> and <i>Start</i>. <i>One</i> holds <code>a.txt</code> and <code>b.txt</code>, <i>Two</i> holds <code>c.txt</code>, <i>Three</i> makes no commit, and <code>git status</code> is clean.',
          'The log lists <i>Three</i>, <i>Two</i>, <i>One</i> and <i>Start</i>, with <i>Three</i> holding nothing new.',
          'The log lists <i>Two</i>, <i>One</i> and <i>Start</i>. <i>One</i> holds <code>b.txt</code> and <code>c.txt</code>, and <i>Two</i> holds <code>a.txt</code>.',
          'The log lists <i>Two</i>, <i>One</i> and <i>Start</i>. <i>One</i> holds <code>a.txt</code> and <code>b.txt</code>, <i>Two</i> holds <code>c.txt</code>, and <code>git status</code> lists <code>c.txt</code> as untracked.',
          'The log lists <i>One</i> and <i>Start</i>. <i>Two</i> failed, because <code>c.txt</code> had been unstaged earlier.'
        ],
        ans: 0,
        sol: [
          '<code>git add .</code> stages <code>a.txt</code> (modified), <code>b.txt</code> and <code>c.txt</code>. Then <code>git restore --staged c.txt</code> removes <code>c.txt</code> from the staging area.',
          '<i>One</i> holds what is staged: <code>a.txt</code> as <i>A2</i> and the new <code>b.txt</code>.',
          '<code>git add c.txt</code> stages it again, so <i>Two</i> holds the new <code>c.txt</code>.',
          'Now the folder matches the last commit, so <i>Three</i> finds nothing to commit and makes none. <code>git status</code> is clean.'
        ],
        end: 'The log lists Two, One and Start; One holds a.txt and b.txt, Two holds c.txt, Three makes no commit, and git status is clean.',
        trap: 'Option B counts <i>Three</i>, which makes no commit. Option C mixes up which files were staged for which commit. Option D lists <code>c.txt</code> as untracked after it has been committed. Option E believes an earlier unstaging blocks a later <code>git add</code>.'
      }
    ]
  });
})();
