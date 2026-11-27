(function () {
  var code = MA.code, c = MA.c;
  function seq() { return [].slice.call(arguments).map(c).join(", then "); }
  var T = ["what-a-commit-is", "staging-area"];
  MA.mixed("commits", {
    questions: [
      {
        topics: T,
        stem: '<p>Hal\'s repository has one commit, <i>Add menu</i>. He edits <code>menu.txt</code> and then runs these commands in order:</p>' +
          code('git commit -m "Update menu"\ngit add menu.txt\ngit commit -m "Update menu"') +
          '<p class="ask">How many commits does <code>git log --oneline</code> list now?</p>',
        opts: [c('0'), c('1'), c('2'), c('3'), c('4')],
        ans: 2,
        sol: [
          'The first <code>git commit</code> finds nothing staged and makes no commit.',
          '<code>git add menu.txt</code> stages the edit.',
          'The second <code>git commit</code> saves it as a new commit.',
          'The log lists <i>Add menu</i> and the new commit: 2.'
        ],
        end: 'The log lists 2 commits.',
        trap: 'Option D counts the commit that failed. Option B ignores the second commit, and option A ignores them all.'
      },
      {
        topics: T,
        stem: '<p>Nina has changed <code>shopping.txt</code> and <code>recipe.txt</code>. She stages only <code>shopping.txt</code>, runs <code>git commit -m "Update shopping"</code>, and then runs <code>git log --oneline</code> and <code>git status</code>.</p><p class="ask">Which statement is true?</p>',
        opts: [
          'The log has one new line at the top, and <code>git status</code> lists <code>recipe.txt</code> as modified and not staged.',
          'The log has one new line at the top, and <code>git status</code> says <code>working tree clean</code>.',
          'The log has no new line, because <code>recipe.txt</code> was not staged.',
          'The log has one new line at the top, and <code>git status</code> lists <code>shopping.txt</code> as modified.',
          'The log has two new lines, one for each file.'
        ],
        ans: 0,
        sol: [
          'The commit holds what was staged: the change to <code>shopping.txt</code>. So the log gets one new line.',
          'The change to <code>shopping.txt</code> is now in a commit, so Git no longer lists it.',
          '<code>recipe.txt</code> was never staged, so it is still modified in the folder.'
        ],
        end: 'The log has one new line at the top, and git status lists recipe.txt as modified and not staged.',
        trap: 'Option B believes a commit saves every edit. Option C believes that an unstaged file blocks the commit. Option D lists the file that was just committed. Option E makes one commit per file.'
      },
      {
        topics: T,
        stem: '<p>Hal adds the line <i>Salad</i> to <code>menu.txt</code> and runs <code>git add menu.txt</code>. Then he adds the line <i>Pie</i> to the same file and runs <code>git commit -m "Update menu"</code>.</p><p class="ask">Which statement is true afterwards?</p>',
        opts: [
          'One new commit holds both <i>Salad</i> and <i>Pie</i>, and <code>git status</code> says <code>working tree clean</code>.',
          'No commit is made, because the file changed after it was staged.',
          'One new commit holds <i>Pie</i> but not <i>Salad</i>, and <code>git status</code> lists <code>menu.txt</code> as modified.',
          'Two new commits are made, one for <i>Salad</i> and one for <i>Pie</i>.',
          'One new commit holds <i>Salad</i> but not <i>Pie</i>, and <code>git status</code> lists <code>menu.txt</code> as modified.'
        ],
        ans: 4,
        sol: [
          '<code>git add</code> staged the file with <i>Salad</i> in it.',
          'The line <i>Pie</i> came after that and is not staged.',
          'The commit holds the staged version, with <i>Salad</i> only.',
          'The folder still differs from the new commit, so <code>menu.txt</code> shows as modified.'
        ],
        end: 'One new commit holds Salad but not Pie, and git status lists menu.txt as modified.',
        trap: 'Option A supposes the commit reads the folder instead of the staging area. Option B believes a later edit voids the staging. Option C picks the later edit. Option D makes a commit for each edit.'
      },
      {
        topics: T,
        stem: '<p>Eli added the line <i>Call Sam</i> to <code>list.txt</code> and ran <code>git add list.txt</code>. He then ran two commands:</p>' +
          code('$ git diff\n$ git diff --staged\ndiff --git a/list.txt b/list.txt\nindex 9268ef5..f132805 100644\n--- a/list.txt\n+++ b/list.txt\n@@ -1 +1,2 @@\n Pay rent\n+Call Sam') +
          '<p>Then he ran <code>git commit -m "Add Call Sam"</code> and <code>git status</code>.</p><p class="ask">What does <code>git status</code> print?</p>',
        opts: [
          'It lists <code>list.txt</code> under <i>Changes not staged for commit</i>.',
          'It prints <code>nothing to commit, working tree clean</code>.',
          'It lists <code>list.txt</code> under <i>Changes to be committed</i>.',
          'It lists <code>list.txt</code> under <i>Untracked files</i>.',
          'It reports that the commit failed.'
        ],
        ans: 1,
        sol: [
          '<code>git diff</code> printed nothing: no edit is waiting outside the staging area.',
          '<code>git diff --staged</code> shows the added line, so everything he changed is staged.',
          'The commit takes all of it, and the folder then matches the last commit.',
          'So <code>git status</code> says <code>nothing to commit, working tree clean</code>.'
        ],
        end: 'It prints nothing to commit, working tree clean.',
        trap: 'Option A needs an edit that is not staged, and <code>git diff</code> showed none. Option C is what it would say before the commit. Option D is for files Git has never seen. Option E ignores that all of the change was staged.'
      },
      {
        topics: T,
        stem: '<p><code>a.txt</code> and <code>b.txt</code> are new files in a repository that has no commits. Hal wants the log to show two commits, <i>Add b</i> above <i>Add a</i>, and each commit must hold the file named in its message.</p><p class="ask">Which commands do that?</p>',
        opts: [
          seq('git add a.txt', 'git add b.txt', 'git commit -m "Add a"', 'git commit -m "Add b"'),
          seq('git add a.txt', 'git commit -m "Add b"', 'git add b.txt', 'git commit -m "Add a"'),
          seq('git add .', 'git commit -m "Add a"', 'git add .', 'git commit -m "Add b"'),
          seq('git add a.txt', 'git commit -m "Add a"', 'git add b.txt', 'git commit -m "Add b"'),
          seq('git commit -m "Add a"', 'git add a.txt', 'git commit -m "Add b"', 'git add b.txt')
        ],
        ans: 3,
        sol: [
          'Each commit must hold one file, so each file is staged just before its own commit.',
          'The first commit is <i>Add a</i>, with <code>a.txt</code>; the second is <i>Add b</i>, with <code>b.txt</code>.',
          'The log lists the newer commit first, so <i>Add b</i> is above <i>Add a</i>.'
        ],
        end: 'He stages a.txt, commits Add a, stages b.txt, then commits Add b.',
        trap: 'Options A and C stage both files before the first commit, so it holds both and the second commit finds nothing. Option B has the messages the wrong way round. Option E commits before staging anything.'
      },
      {
        topics: T,
        stem: '<p>Ken\'s repository has this log, and he has staged a change to <code>pasta.txt</code>:</p>' +
          code('$ git log --oneline\n1489918 (HEAD -> main) Add sauce\n3c36d79 Add steps\nc710b96 Add pasta') +
          '<p>He runs <code>git commit -m "Add salt"</code>.</p><p class="ask">Which commit will be the parent of the new commit?</p>',
        opts: [
          'Add sauce',
          'Add steps',
          'Add pasta',
          'None: it will be a first commit',
          'The staged change to <code>pasta.txt</code>'
        ],
        ans: 0,
        sol: [
          'The new commit is made on top of the newest commit of the branch.',
          'The log is newest first, so the newest is <i>Add sauce</i>.',
          'That commit becomes the parent of the new one.'
        ],
        end: 'The parent of the new commit will be Add sauce.',
        trap: 'Options B and C pick older commits. Option D forgets that the repository has commits. Option E takes a staged change for a commit.'
      },
      {
        topics: T,
        stem: '<p>Both <code>a.txt</code> and <code>b.txt</code> are modified. Zoe runs these commands in order:</p>' +
          code('git add .\ngit restore --staged b.txt\ngit commit -m "Update a"') +
          '<p class="ask">What is the result?</p>',
        opts: [
          'The commit holds both files, and <code>git status</code> is clean.',
          'The commit holds <code>b.txt</code> only, and <code>a.txt</code> is still modified.',
          'The commit holds <code>a.txt</code> only, and <code>b.txt</code> is still modified and not staged.',
          'The commit holds <code>a.txt</code> only, and the edit to <code>b.txt</code> is lost.',
          'The commit fails, because a file was unstaged.'
        ],
        ans: 2,
        sol: [
          '<code>git add .</code> stages both files.',
          '<code>git restore --staged b.txt</code> takes <code>b.txt</code> out of the staging area, and its edit stays in the folder.',
          'The commit holds what is staged: <code>a.txt</code>.',
          '<code>b.txt</code> is modified and not staged.'
        ],
        end: 'The commit holds a.txt only, and b.txt is still modified and not staged.',
        trap: 'Option A ignores the unstaging. Option B reverses the two files. Option D believes that unstaging throws the edit away, but it only leaves it in the folder. Option E invents a failure.'
      },
      {
        topics: T,
        stem: '<p>Pia changed line two of <code>a.txt</code> and added a fourth line to it. She also added a line to <code>b.txt</code>. She ran <code>git add a.txt</code>, and then <code>git commit -m "Update a"</code>, which printed:</p>' +
          code('[main 11fba6a] Update a\n 1 file changed, 2 insertions(+), 1 deletion(-)') +
          '<p class="ask">What does <code>git status</code> list next?</p>',
        opts: [
          'Nothing: the working tree is clean.',
          '<code>a.txt</code> as modified, because she changed two lines of it.',
          '<code>a.txt</code> and <code>b.txt</code>, both under <i>Changes to be committed</i>.',
          '<code>b.txt</code> as untracked.',
          '<code>b.txt</code> under <i>Changes not staged for commit</i>, as modified.'
        ],
        ans: 4,
        sol: [
          '<code>1 file changed</code> says that only one file went into the commit: the staged one, <code>a.txt</code>.',
          'Its replaced line counts as one deletion and one insertion, and the fourth line as another insertion.',
          '<code>b.txt</code> was never staged, so it is still modified in the folder.'
        ],
        end: 'git status lists b.txt under Changes not staged for commit, as modified.',
        trap: 'Option A believes the commit took both files. Option B forgets that the whole staged version of <code>a.txt</code> was committed. Option C lists files as staged after the commit used them up. Option D calls <code>b.txt</code> untracked, but a commit already holds it.'
      },
      {
        topics: T,
        stem: '<p>Cal made his first commit, which holds <code>notes.txt</code>. Then he added a line to <code>notes.txt</code>, ran <code>git add notes.txt</code>, ran <code>git status</code>, and then ran <code>git commit -m "More"</code>.</p><p class="ask">Which describes what he saw?</p>',
        opts: [
          'The status called the change <i>new file</i>, and the commit line showed <code>(root-commit)</code>.',
          'The status called the change <i>modified</i>, and the commit line had no <code>(root-commit)</code>, because an earlier commit exists.',
          'The status called the change <i>modified</i>, and the commit line showed <code>(root-commit)</code> again.',
          'The status called the change <i>new file</i>, and the commit line had no <code>(root-commit)</code>.',
          'The status listed nothing to commit, because the file had been committed before.'
        ],
        ans: 1,
        sol: [
          'An earlier commit holds <code>notes.txt</code>, so a staged change to it is <i>modified</i>, not <i>new file</i>.',
          '<code>(root-commit)</code> appears only on the very first commit of a repository.',
          'This is his second commit, so the line shows only <code>[main 84a8a0f] More</code> and the usual counts.'
        ],
        end: 'The status called the change modified, and the commit line had no (root-commit).',
        trap: 'Options A and D call the change <i>new file</i>, which is for a file that no commit holds. Options A and C show <code>(root-commit)</code>, which is only for the first commit. Option E ignores the edit that was staged.'
      },
      {
        topics: T,
        stem: '<p>Dee\'s repository has one commit, <i>Start</i>, in which <code>a.txt</code> holds <i>v1</i>. She then does these things in order:</p>' +
          code('edit a.txt to hold v2\ngit add a.txt\nedit a.txt to hold v3\ngit commit -m "Two"\ngit add a.txt\ngit commit -m "Three"\ngit commit -m "Four"') +
          '<p class="ask">Which statement describes the result?</p>',
        opts: [
          'The log lists <i>Four</i>, <i>Three</i>, <i>Two</i> and <i>Start</i>. <i>Two</i> holds <i>v2</i> and <i>Three</i> holds <i>v3</i>.',
          'The log lists <i>Three</i>, <i>Two</i> and <i>Start</i>. Both <i>Two</i> and <i>Three</i> hold <i>v3</i>.',
          'The log lists <i>Three</i> and <i>Start</i>, because <i>Two</i> failed when the file changed after staging.',
          'The log lists <i>Three</i>, <i>Two</i> and <i>Start</i>. <i>Two</i> holds <i>v2</i> and <i>Three</i> holds <i>v3</i>.',
          'The log lists <i>Three</i>, <i>Two</i> and <i>Start</i>. <i>Two</i> holds <i>v1</i> and <i>Three</i> holds <i>v2</i>.'
        ],
        ans: 3,
        sol: [
          '<i>Two</i> is made with the staged version of the file, <i>v2</i>. The later edit to <i>v3</i> is not in it.',
          '<code>git add a.txt</code> then stages <i>v3</i>, and <i>Three</i> holds it.',
          'The folder now matches the last commit, so <i>Four</i> finds nothing to commit and makes no commit.',
          'The log is newest first: <i>Three</i>, <i>Two</i>, <i>Start</i>.'
        ],
        end: 'The log lists Three, Two and Start; Two holds v2 and Three holds v3.',
        trap: 'Option A counts <i>Four</i>, which makes no commit because nothing changed. Option B believes <i>Two</i> read the folder. Option C believes a commit fails after a later edit. Option E shifts every version one commit back.'
      }
    ]
  });
})();
