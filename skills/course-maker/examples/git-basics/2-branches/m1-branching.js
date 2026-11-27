(function () {
  var code = MA.code, c = MA.c;
  function seq() { return [].slice.call(arguments).map(c).join(", then "); }
  MA.mixed("branching", {
    questions: [
      {
        topics: ["what-a-branch-is", "staging-area"],
        stem: '<p>Ana\'s repository has one commit, <i>Add todo</i>, on <code>main</code>. She runs these commands in order:</p>' +
          code('git switch -c notes\n(add a line to todo.txt)\ngit add todo.txt\ngit commit -m "Add Call Sam"\ngit switch main') +
          '<p class="ask">What does she find on <code>main</code>?</p>',
        opts: [
          'The log lists two commits, and <code>todo.txt</code> has two lines.',
          'The log lists one commit, and <code>todo.txt</code> has two lines.',
          'The log lists two commits, and <code>todo.txt</code> has one line.',
          'The log lists no commits, because the commit is on <code>notes</code>.',
          'The log lists one commit, and <code>todo.txt</code> has one line.'
        ],
        ans: 4,
        sol: [
          '<code>git switch -c notes</code> creates <code>notes</code> and moves to it, so the new commit goes on <code>notes</code>.',
          '<code>main</code> still points to <i>Add todo</i>, so its log lists one commit.',
          'Switching back changes the folder to match <code>main</code>, so <code>todo.txt</code> has one line again.'
        ],
        end: 'The log lists one commit, and todo.txt has one line.',
        trap: 'Options A and C suppose that the new commit is on <code>main</code>. Option B keeps the new line in the folder, but the folder follows the branch. Option D forgets that <code>main</code> has its own earlier commit.'
      },
      {
        topics: ['merging', 'what-a-branch-is'],
        stem: '<p>Mia is on the branch <code>fix</code>, which has one commit that <code>main</code> lacks. <code>main</code> has no new commits. She wants <code>main</code> to hold the fix, and the name <code>fix</code> removed afterwards.</p><p class="ask">Which commands do that?</p>',
        opts: [
          seq('git switch main', 'git merge fix', 'git branch -d fix'),
          seq('git merge main', 'git switch main', 'git branch -d fix'),
          seq('git switch main', 'git branch -d fix', 'git merge fix'),
          seq('git switch main', 'git merge main', 'git branch -d fix'),
          seq('git branch -d fix', 'git switch main', 'git merge fix')
        ],
        ans: 0,
        sol: [
          'A merge changes the branch you are on, so she first moves to <code>main</code>.',
          '<code>git merge fix</code> then brings the commit into <code>main</code>.',
          'Only when the work is merged can <code>git branch -d fix</code> remove the name.'
        ],
        end: 'She switches to main, merges fix, then deletes fix.',
        trap: 'Option B merges in the wrong direction. Options C and E delete the branch before it is merged, and Git refuses. Option D merges <code>main</code> into itself, which does nothing.'
      },
      {
        topics: ['merging', 'what-a-branch-is'],
        stem: '<p>Mia ran these commands on <code>main</code>:</p>' +
          code('$ git merge fix\nUpdating 26605c2..6117f6d\nFast-forward\n a.txt | 1 +\n 1 file changed, 1 insertion(+)') +
          '<p class="ask">What is the state of the branches now?</p>',
        opts: [
          '<code>main</code> is unchanged, and <code>fix</code> has moved forward.',
          'A merge commit joins <code>main</code> and <code>fix</code>.',
          '<code>main</code> points to the same commit as <code>fix</code>, and no new commit was made.',
          'The branch <code>fix</code> has been deleted.',
          '<code>main</code> points to a new commit made by the merge, and <code>fix</code> points to the old <code>main</code>.'
        ],
        ans: 2,
        sol: [
          '<code>Fast-forward</code> means that Git moved the label of the branch she was on.',
          '<code>Updating 26605c2..6117f6d</code> shows <code>main</code> moving from its old commit to the commit of <code>fix</code>.',
          'No new commit is made, and <code>fix</code> still exists.'
        ],
        end: 'main points to the same commit as fix, and no new commit was made.',
        trap: 'Option A swaps the roles of the two branches. Options B and E describe a merge commit, which a fast-forward does not make. Option D believes that merging deletes the branch.'
      },
      {
        topics: ['merging', 'what-a-branch-is'],
        stem: '<p>Mia\'s <code>main</code> branch holds <code>a.txt</code> and <code>m.txt</code>. Her <code>feature</code> branch holds <code>a.txt</code> and <code>f.txt</code>. On <code>main</code> she runs <code>git merge feature</code>, which makes a merge commit. Then she runs <code>git switch feature</code> and <code>ls</code>.</p><p class="ask">What does <code>ls</code> list?</p>',
        opts: [
          c('a.txt') + ', ' + c('f.txt') + ' and ' + c('m.txt') + ', because the merge also changed ' + c('feature'),
          c('f.txt') + ' and ' + c('m.txt') + ' only',
          c('a.txt') + ' and ' + c('m.txt'),
          c('a.txt') + ' and ' + c('f.txt'),
          'No files, because ' + c('feature') + ' was merged'
        ],
        ans: 3,
        sol: [
          'A merge changes only the branch you are on. Here that was <code>main</code>.',
          '<code>feature</code> still points to its own last commit.',
          'Switching to it puts its files in the folder: <code>a.txt</code> and <code>f.txt</code>.'
        ],
        end: 'The folder lists a.txt and f.txt.',
        trap: 'Option A believes the merge works both ways. Option B and option C each drop a file that <code>feature</code> holds or add one that it lacks. Option E believes that a merged branch is emptied.'
      },
      {
        topics: ['merging', 'what-a-commit-is'],
        stem: '<p>After a merge, Mia looked at the history:</p>' +
          code('$ git log --oneline --graph --all\n*   dcc74bd (HEAD -> main) Merge branch \'feature\'\n|\\  \n| * af52d6a (feature) Add f\n* | 26de37b Add m\n|/  \n* f152ff1 Add a\n\n$ git log -1\ncommit dcc74bde11593b15bda93d6d955b2115a2b1920b (HEAD -> main)\nMerge: 26de37b af52d6a\nAuthor: Mia <mia@example.com>\nDate:   Wed Nov 15 04:13:20 2023 +0000\n\n    Merge branch \'feature\'') +
          '<p class="ask">Which commits are the two parents of the merge commit?</p>',
        opts: [
          '<i>Add a</i> and <i>Add m</i>',
          '<i>Add m</i> and <i>Add f</i>',
          '<i>Add a</i> and <i>Add f</i>',
          '<i>Add f</i> and the merge commit itself',
          '<i>Merge branch \'feature\'</i> and <i>Add a</i>'
        ],
        ans: 1,
        sol: [
          'The <code>Merge:</code> line lists the parents: <code>26de37b</code> and <code>af52d6a</code>.',
          'In the log, <code>26de37b</code> is <i>Add m</i>, the last commit of <code>main</code> before the merge.',
          'And <code>af52d6a</code> is <i>Add f</i>, the last commit of <code>feature</code>.'
        ],
        end: 'The parents are Add m and Add f.',
        trap: 'Options A and C name <i>Add a</i>, the commit where the lines split, which is an ancestor of both parents but not a parent of the merge. Option D and option E name the merge commit itself.'
      },
      {
        topics: ['merging', 'what-a-branch-is'],
        stem: '<p>Ravi is on <code>main</code>. He runs <code>git branch -d trial</code> and Git prints:</p>' +
          code('error: The branch \'trial\' is not fully merged.\nIf you are sure you want to delete it, run \'git branch -D trial\'.') +
          '<p>He then runs <code>git merge trial</code>, which prints <code>Fast-forward</code>, and then <code>git branch -d trial</code> again.</p><p class="ask">What happens the second time?</p>',
        opts: [
          'Git refuses again, because a fast-forward only moves a label.',
          'Git refuses again, because a branch can be deleted only with <code>-D</code>.',
          'Git deletes <code>trial</code>, because its commits are now in <code>main</code>.',
          'Git deletes <code>trial</code>, and its commits vanish from <code>main</code>.',
          'Git deletes <code>main</code>, because the two branches are the same.'
        ],
        ans: 2,
        sol: [
          '<code>git branch -d</code> refuses while some commit of the branch is not in the branch you are on.',
          'The fast-forward moved <code>main</code> to the last commit of <code>trial</code>, so every commit of <code>trial</code> is in <code>main</code> now.',
          'Deleting the label removes only the name. The commits stay in <code>main</code>.'
        ],
        end: 'Git deletes trial, because its commits are now in main.',
        trap: 'Option A forgets that the fast-forward brought the commits into <code>main</code>. Option B invents a rule: <code>-d</code> works on merged branches. Option D believes that deleting a name deletes commits that another branch holds. Option E confuses which name is deleted.'
      },
      {
        topics: ['merging', 'staging-area'],
        stem: '<p>Dee merged <code>one</code> into <code>main</code>, and the merge stopped on a conflict in <code>f.txt</code>. She edited <code>f.txt</code> to hold the lines she wants, with no marker lines left. Then she ran <code>git commit -m "Merge one"</code>:</p>' +
          code('error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use \'git add/rm <file>\'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\nU\tf.txt') +
          '<p class="ask">What did she forget?</p>',
        opts: [
          'To run <code>git merge --abort</code> first.',
          'To switch back to <code>main</code>.',
          'To delete the branch <code>one</code>.',
          'To remove the marker lines from <code>f.txt</code>.',
          'To run <code>git add f.txt</code>, which marks the conflict as resolved.'
        ],
        ans: 4,
        sol: [
          'Git lists <code>f.txt</code> as unmerged until it is staged again.',
          'Her edit resolves the clash, but Git is only told that when she runs <code>git add f.txt</code>.',
          'After that, <code>git commit</code> makes the merge commit.'
        ],
        end: 'She forgot to run git add f.txt, which marks the conflict as resolved.',
        trap: 'Option A cancels the merge and loses her work. Options B and C do nothing about the unmerged file. Option D is not the problem: the stem says that no markers are left.'
      },
      {
        topics: ['what-a-branch-is', 'staging-area'],
        stem: '<p>Ana is on <code>main</code>, which has one commit, <i>Add a</i>. She runs <code>git switch -c idea</code>, adds a line to <code>a.txt</code> and runs <code>git commit -m "Add b"</code>. Git prints:</p>' +
          code('On branch idea\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   a.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")') +
          '<p class="ask">Where do the branches point now?</p>',
        opts: [
          '<code>idea</code> and <code>main</code> both still point to <i>Add a</i>, and the edit is only in the folder.',
          '<code>idea</code> points to a new commit, and <code>main</code> still points to <i>Add a</i>.',
          '<code>main</code> points to a new commit, and <code>idea</code> still points to <i>Add a</i>.',
          '<code>idea</code> does not exist, because the commit failed.',
          '<code>idea</code> still points to <i>Add a</i>, and the edit has moved to <code>main</code>.'
        ],
        ans: 0,
        sol: [
          '<code>git switch -c idea</code> created the branch at <i>Add a</i> and moved to it.',
          'The edit was not staged, so the commit found nothing to save and made no commit.',
          'No commit means no branch moved: both names are still on <i>Add a</i>. The edit exists only in the folder.'
        ],
        end: 'idea and main both still point to Add a, and the edit is only in the folder.',
        trap: 'Options B and C suppose that a commit was made. Option D believes the failed commit undid the branch, but the branch was created earlier. Option E invents a move of the edit.'
      },
      {
        topics: ['merging', 'what-a-branch-is', 'what-a-commit-is'],
        stem: '<p>A repository has one commit, <i>Start</i>. Then these things happen in order:</p>' +
          code('git switch -c feature\n(commit "F1")\ngit switch main\ngit merge feature\ngit switch -c fix\n(commit "X1")\ngit switch main\n(commit "M1")\ngit merge fix') +
          '<p class="ask">Which statement describes the result?</p>',
        opts: [
          'Both merges were fast-forwards, so the log on <code>main</code> lists 4 commits.',
          'The first merge made a merge commit, the second was a fast-forward, and the log lists 5 commits.',
          'Both merges made merge commits, and the log lists 6 commits.',
          'The first merge was a fast-forward, the second made a merge commit, and the log lists 5 commits.',
          'The first merge was a fast-forward, the second made a merge commit, and the log lists 6 commits.'
        ],
        ans: 3,
        sol: [
          'At the first merge, <code>main</code> still points to <i>Start</i>, and <code>feature</code> is one commit ahead. Git only moves the label: a fast-forward.',
          'Then <code>fix</code> starts at <i>F1</i> and gets <i>X1</i>, while <code>main</code> gets <i>M1</i>. Each has a commit the other lacks.',
          'The second merge cannot move a label, so Git makes a merge commit.',
          'The log on <code>main</code> lists <i>Start</i>, <i>F1</i>, <i>X1</i>, <i>M1</i> and the merge commit: 5 commits.'
        ],
        end: 'The first merge was a fast-forward, the second made a merge commit, and the log lists 5 commits.',
        trap: 'Option A treats the second merge as a fast-forward, although <code>main</code> had its own new commit. Option B swaps the two merges. Option C makes the first merge a merge commit. Option E counts one commit too many.'
      },
      {
        topics: ['merging', 'what-a-branch-is'],
        stem: '<p>Kay\'s <code>vegan</code> branch changed a line of <code>menu.txt</code> and added a new file, <code>vegan.txt</code>. Her <code>main</code> branch changed the same line differently. She runs <code>git merge vegan</code>, and it stops on a conflict in <code>menu.txt</code>. She decides to give up, runs <code>git merge --abort</code>, and then runs <code>git log --oneline --all --graph</code>, <code>git status</code> and <code>ls</code>.</p><p class="ask">What does she see?</p>',
        opts: [
          'A merge commit joins the two branches, and <code>menu.txt</code> still holds the marker lines.',
          'No merge commit; <code>git status</code> is clean, <code>menu.txt</code> is as it was on <code>main</code>, and <code>vegan.txt</code> is not in the folder.',
          'No merge commit, but <code>vegan.txt</code> is in the folder, and <code>menu.txt</code> is as it was on <code>main</code>.',
          'The branch <code>vegan</code> is gone from the log, because the merge was cancelled.',
          'No merge commit, but <code>menu.txt</code> still holds the marker lines until she fixes it.'
        ],
        ans: 1,
        sol: [
          '<code>git merge --abort</code> puts everything back as it was before the merge started.',
          'No merge commit exists, and <code>main</code> and <code>vegan</code> are still two separate lines in the log.',
          'The files return to the version on <code>main</code>: <code>menu.txt</code> has her own line, and <code>vegan.txt</code>, which came only from the merge, is removed from the folder.',
          '<code>git status</code> says <code>nothing to commit, working tree clean</code>.'
        ],
        end: 'No merge commit; git status is clean, menu.txt is as it was on main, and vegan.txt is not in the folder.',
        trap: 'Option A describes a merge that went through. Option C keeps a file that the merge brought in. Option D believes that cancelling deletes the branch. Option E keeps the half-merged state that the command removes.'
      }
    ]
  });
})();
