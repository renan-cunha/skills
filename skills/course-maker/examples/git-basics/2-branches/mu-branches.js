(function () {
  var code = MA.code, c = MA.c;
  var T = ["what-a-branch-is", "merging"];
  MA.mixed("u-branches", {
    questions: [
      {
        topics: T,
        stem: '<p>Dee\'s repository has two commits on <code>main</code>, <i>Add a</i> and <i>Add b</i>. She runs <code>git switch -c fix</code>, then <code>git switch -c notes</code>, and then <code>git branch</code>:</p>' +
          code('  fix\n  main\n* notes') +
          '<p class="ask">What does this output tell her?</p>',
        opts: [
          'The star marks the newest branch, so <code>notes</code> holds a commit that the other two lack.',
          'The star marks the branch with unmerged work, so <code>main</code> and <code>fix</code> are fully merged.',
          'The star marks the branch she is on. She made no commit, so all three names point to <i>Add b</i>.',
          'The star marks the branch she created first, so <code>notes</code> was created before <code>fix</code>.',
          'The star marks the branch that Git will delete next, because it has no commits of its own.'
        ],
        ans: 2,
        sol: [
          'In the list of <code>git branch</code>, the star marks the current branch: the one she is on.',
          '<code>git switch -c</code> creates a branch at the commit where she stands. She made no commit after that.',
          'So <code>main</code>, <code>fix</code> and <code>notes</code> all point to the same commit, <i>Add b</i>.'
        ],
        end: 'The star marks the branch she is on, and all three names point to Add b.',
        trap: 'Options A, B and D give the star a meaning that it does not have. Option E invents a deletion: Git never deletes a branch on its own.'
      },
      {
        topics: T,
        stem: '<p>Ana is on <code>main</code>, which has one commit, <i>Add a</i>. She runs <code>git branch idea</code>, then adds a file <code>n.txt</code>, stages it and commits it with the message <i>Add n</i>. Then she runs <code>git log --oneline</code>.</p><p class="ask">Which statement is true?</p>',
        opts: [
          'The log shows <code>(HEAD -> main)</code> on <i>Add n</i>, and <code>(idea)</code> on <i>Add a</i>.',
          'The log shows <code>(HEAD -> idea)</code> on <i>Add n</i>, and <code>main</code> on <i>Add a</i>.',
          'The log shows <code>(HEAD -> main, idea)</code> on <i>Add n</i>, because both names move together.',
          'The log shows only <i>Add a</i>, because the commit belongs to <code>idea</code> and the log lists <code>main</code>.',
          'The command <code>git branch idea</code> fails, because a branch needs <code>git switch -c</code>.'
        ],
        ans: 0,
        sol: [
          '<code>git branch idea</code> creates the label but does not move her to it. She stays on <code>main</code>.',
          'The new commit goes on the branch she is on, so <code>main</code> moves forward to <i>Add n</i>.',
          '<code>idea</code> stays on <i>Add a</i>.'
        ],
        end: 'The log shows (HEAD -> main) on Add n, and (idea) on Add a.',
        trap: 'Option B believes that creating a branch moves her to it, which only <code>git switch -c</code> does. Option C believes that all names move together. Option D mixes up which commits the log lists. Option E invents a failure: <code>git branch idea</code> is valid.'
      },
      {
        topics: T,
        stem: '<p>Kay\'s <code>main</code> has the commits <i>Add a</i> and <i>Add m</i>, and a branch <code>feature</code> has the commits <i>Add a</i> and <i>Add f</i>. They changed different files. On <code>main</code> she runs <code>git merge feature</code> and accepts the message that Git suggests.</p><p class="ask">What does she find?</p>',
        opts: [
          'Git prints <code>Fast-forward</code>, and the log on <code>main</code> lists 3 commits.',
          'Git stops on a conflict, because both branches changed something.',
          'Git makes a merge commit, but <code>main</code> loses <code>m.txt</code>, because <code>feature</code> does not hold it.',
          'Git makes a merge commit, and the log on <code>main</code> lists 3 commits.',
          'Git makes a merge commit, the log on <code>main</code> lists 4 commits, and the folder holds <code>a.txt</code>, <code>f.txt</code> and <code>m.txt</code>.'
        ],
        ans: 4,
        sol: [
          'Both branches have a commit that the other lacks, so Git cannot just move a label. It makes a merge commit.',
          'They changed different files, so nothing clashes and there is no conflict.',
          'The log on <code>main</code> lists <i>Add a</i>, <i>Add m</i>, <i>Add f</i> and the merge commit: 4 commits.',
          'The folder holds the files of both branches: <code>a.txt</code>, <code>f.txt</code> and <code>m.txt</code>.'
        ],
        end: 'Git makes a merge commit, the log on main lists 4 commits, and the folder holds a.txt, f.txt and m.txt.',
        trap: 'Option A believes a fast-forward is possible, but <code>main</code> has its own new commit. Option B believes that any change by both branches is a conflict, but it takes the same lines. Option C drops a file that <code>main</code> already had. Option D forgets to count the merge commit.'
      },
      {
        topics: T,
        stem: '<p>Dee merged <code>sun</code> into <code>main</code> and the merge stopped. <code>list.txt</code> now holds:</p>' +
          code('Bread\n<<<<<<< HEAD\nTea\n=======\nCoffee\n>>>>>>> sun\nEggs') +
          '<p>She wants the final list to hold <i>Tea</i> and <i>Coffee</i>, one under the other, and no marker lines.</p><p class="ask">Which text must <code>list.txt</code> hold before she runs <code>git add list.txt</code>?</p>',
        opts: [
          code('Bread\nTea\nEggs'),
          code('Bread\nCoffee\nEggs'),
          code('Bread\nTea\n=======\nCoffee\nEggs'),
          code('Bread\nTea\nCoffee\nEggs'),
          code('Bread\n<<<<<<< HEAD\nTea\nCoffee\n>>>>>>> sun\nEggs')
        ],
        ans: 3,
        sol: [
          'The lines between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> and <code>=======</code> are from <code>main</code>: <i>Tea</i>.',
          'The lines between <code>=======</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; sun</code> are from <code>sun</code>: <i>Coffee</i>.',
          'She wants both, so she keeps both lines and deletes the three marker lines.',
          'The file is then <i>Bread</i>, <i>Tea</i>, <i>Coffee</i>, <i>Eggs</i>.'
        ],
        end: 'The file must hold Bread, Tea, Coffee and Eggs, with no marker lines.',
        trap: 'Option A keeps only <i>Tea</i> and option B only <i>Coffee</i>. Option C leaves the <code>=======</code> line in the file. Option E keeps two of the markers, which Git does not remove by itself.'
      },
      {
        topics: T,
        stem: '<p>Dee fixed <code>list.txt</code> after the conflict and ran <code>git add list.txt</code>. Then she ran <code>git status</code>.</p><p class="ask">Which output does she see?</p>',
        opts: [
          code('On branch main\nYou have unmerged paths.\n\nUnmerged paths:\n\tboth modified:   list.txt'),
          code('On branch main\nAll conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)'),
          code('On branch main\nnothing to commit, working tree clean'),
          code('On branch main\nChanges not staged for commit:\n\tmodified:   list.txt'),
          code('On branch main\nAll conflicts fixed. The merge is complete.')
        ],
        ans: 1,
        sol: [
          '<code>git add list.txt</code> tells Git that the conflict in the file is resolved.',
          'The merge itself is not finished, because the merge commit has not been made yet.',
          'So <code>git status</code> says that all conflicts are fixed but she is still merging, and tells her to run <code>git commit</code>.'
        ],
        end: 'Git says that all conflicts are fixed but she is still merging.',
        trap: 'Option A is the state before <code>git add</code>. Option C and option E suppose that the merge is complete, but the commit is still to be made. Option D is the state of a file that was edited and not staged, not of a merge.'
      },
      {
        topics: T,
        stem: '<p>Ravi has <i>Add a</i> on <code>main</code>. A branch <code>ff</code> has two more commits, <i>F1</i> and <i>F2</i>, and <code>main</code> has no new commit. He runs <code>git merge ff</code> on <code>main</code>, then <code>git log --oneline</code> and <code>git branch</code>.</p><p class="ask">Which statement is true?</p>',
        opts: [
          'Git prints <code>Fast-forward</code>. The log lists 3 commits, with <code>(HEAD -> main, ff)</code> on <i>F2</i>, and <code>git branch</code> still lists <code>ff</code>.',
          'Git prints <code>Fast-forward</code>. The log lists 4 commits, with a merge commit on top.',
          'Git makes a merge commit, and the log lists 4 commits.',
          'Git prints <code>Fast-forward</code>, and <code>ff</code> is deleted from the list of <code>git branch</code>.',
          'Git prints <code>Fast-forward</code>. The log on <code>main</code> still lists only <i>Add a</i>, because <code>ff</code> keeps the commits.'
        ],
        ans: 0,
        sol: [
          '<code>main</code> has nothing that <code>ff</code> lacks, so Git only moves the label <code>main</code> to <i>F2</i>.',
          'No merge commit is made. The log lists <i>F2</i>, <i>F1</i> and <i>Add a</i>: 3 commits.',
          'Both names, <code>main</code> and <code>ff</code>, now point to <i>F2</i>, and <code>ff</code> is still in the list.'
        ],
        end: 'Git prints Fast-forward, the log lists 3 commits with main and ff on F2, and ff is still listed.',
        trap: 'Options B and C add a merge commit, but a fast-forward makes none. Option D believes that merging deletes the branch. Option E believes the commits stay only on <code>ff</code>, but <code>main</code> now includes them.'
      },
      {
        topics: T,
        stem: '<p>Mia has <i>Add a</i> on <code>main</code>. The branch <code>feature</code> adds <i>Add f</i> and <code>main</code> adds <i>Add m</i>. By mistake, she is on <code>feature</code> when she runs <code>git merge main</code>. Git makes a merge commit. Then she runs <code>git switch main</code> and <code>ls</code>.</p><p class="ask">What does she find?</p>',
        opts: [
          'The merge commit is on <code>main</code>, and the folder holds <code>a.txt</code>, <code>f.txt</code> and <code>m.txt</code>.',
          'The merge failed, because <code>main</code> cannot be merged into another branch.',
          'The merge commit is on <code>feature</code>, and <code>main</code> now holds <code>f.txt</code> too.',
          'The merge commit is on <code>feature</code>. <code>main</code> did not change, so the folder holds <code>a.txt</code> and <code>m.txt</code>.',
          'The merge commit is on <code>feature</code>, and the folder holds <code>a.txt</code> and <code>f.txt</code>, because Git keeps the files of the branch she was on.'
        ],
        ans: 3,
        sol: [
          'A merge changes the branch she is on. She was on <code>feature</code>, so <code>feature</code> got the merge commit.',
          '<code>main</code> did not move, and it never had <code>f.txt</code>.',
          'After <code>git switch main</code>, the folder shows the files of <code>main</code>: <code>a.txt</code> and <code>m.txt</code>.'
        ],
        end: 'The merge commit is on feature, main did not change, and the folder holds a.txt and m.txt.',
        trap: 'Options A and C put the merge commit on <code>main</code>. Option B invents a rule against merging <code>main</code>. Option E forgets that switching to <code>main</code> changes the folder.'
      },
      {
        topics: T,
        stem: '<p>Kay merged <code>feature</code> into <code>main</code> with a merge commit. The log on <code>main</code> lists <i>Merge branch \'feature\'</i>, <i>Add m</i>, <i>Add f</i> and <i>Add a</i>. She then runs <code>git branch -d feature</code>, and Git prints <code>Deleted branch feature (was 7e1408f).</code> Then she runs <code>git log --oneline</code> again.</p><p class="ask">What does the log list now?</p>',
        opts: [
          'Three commits, because <i>Add f</i> went away with its branch.',
          'Three commits, because the merge commit is deleted with the branch.',
          'The same four commits, because deleting the name does not delete commits that <code>main</code> holds.',
          'Nothing, because the branch that Git deleted was needed by the log.',
          'Five commits, because deleting a branch makes a new commit.'
        ],
        ans: 2,
        sol: [
          'A branch is only a label. <code>git branch -d feature</code> removes the label.',
          '<i>Add f</i> is also part of the history of <code>main</code>, because the merge commit has it as a parent.',
          'So the log of <code>main</code> still lists all four commits.',
          'Git allowed the deletion because the commits of <code>feature</code> were already in <code>main</code>.'
        ],
        end: 'The log lists the same four commits, because deleting the name does not delete commits that main holds.',
        trap: 'Options A and B believe that commits are stored inside the branch. Option D believes the log needs the branch name. Option E believes deleting a branch records a commit.'
      },
      {
        topics: T,
        stem: '<p>Dee merged <code>sun</code> into <code>main</code>, solved a conflict in <code>list.txt</code> by keeping the line <i>Coffee</i>, ran <code>git add list.txt</code> and then <code>git commit --no-edit</code>. The log before the merge was <code>main</code>: <i>Tea</i> on top of <i>Add list</i>, and <code>sun</code>: <i>Coffee</i> on top of <i>Add list</i>.</p><p class="ask">Which statement is true now?</p>',
        opts: [
          '<code>main</code> has no merge commit, because a merge with a conflict is made as a fast-forward.',
          '<code>main</code> has a merge commit with the parents <i>Tea</i> and <i>Add list</i>, and <code>sun</code> is deleted.',
          '<code>sun</code> and <code>main</code> both point to the merge commit.',
          '<code>main</code> still points to <i>Tea</i>, because the conflict stopped the merge for good.',
          '<code>main</code> has a merge commit with the parents <i>Tea</i> and <i>Coffee</i>, and <code>sun</code> still points to <i>Coffee</i>.'
        ],
        ans: 4,
        sol: [
          'After <code>git add</code>, <code>git commit --no-edit</code> concludes the merge and makes the merge commit.',
          'Its two parents are the last commits of the two branches: <i>Tea</i> and <i>Coffee</i>.',
          'The merge changed only <code>main</code>. <code>sun</code> still points to <i>Coffee</i>.'
        ],
        end: 'main has a merge commit with the parents Tea and Coffee, and sun still points to Coffee.',
        trap: 'Option A invents a fast-forward, which is impossible here. Option B names the wrong parent and believes the branch is deleted. Option C believes the merge moves both names. Option D believes a conflict ends the merge, but she finished it.'
      },
      {
        topics: T,
        stem: '<p>On <code>main</code>, Ravi merged the branch <code>fix</code> and Git made a merge commit. The branch <code>idea</code> has a commit that <code>main</code> does not hold; he has not merged it. He runs <code>git branch -d fix</code> and then <code>git branch -d idea</code>.</p><p class="ask">What happens?</p>',
        opts: [
          'Git deletes <code>fix</code> and refuses to delete <code>idea</code>, because its commit is not in <code>main</code>.',
          'Git deletes both, because <code>-d</code> never refuses.',
          'Git refuses both, because both branches still exist as labels.',
          'Git refuses to delete <code>fix</code>, because a merge commit keeps it alive, and deletes <code>idea</code>.',
          'Git deletes <code>fix</code>, and deletes <code>idea</code> too after printing a warning.'
        ],
        ans: 0,
        sol: [
          '<code>git branch -d</code> deletes a branch only when all its commits are in the branch he is on.',
          'The commits of <code>fix</code> were merged, so <code>fix</code> is deleted.',
          'The commit of <code>idea</code> is not in <code>main</code>, so Git prints that it is not fully merged and keeps <code>idea</code>.'
        ],
        end: 'Git deletes fix and refuses to delete idea, because its commit is not in main.',
        trap: 'Option B and option E believe that <code>-d</code> deletes unmerged work. Option C refuses a branch that is safe to delete. Option D swaps the two branches.'
      },
      {
        topics: T,
        stem: '<p>A repository has one commit, <i>Start</i>. Then Mia does these things in order:</p>' +
          code('git switch -c fix\n(commit "F1")\ngit switch main\n(commit "M1")\ngit merge fix        (a conflict stops it)\n(edit the file, git add it)\ngit commit --no-edit\ngit branch -d fix') +
          '<p class="ask">Which statement describes the result?</p>',
        opts: [
          'Git refuses the last command, because the conflict means that <code>fix</code> is not merged.',
          '<code>main</code> lists 3 commits, because the merge made no commit.',
          '<code>main</code> lists 4 commits, and Git refuses to delete <code>fix</code>.',
          '<code>main</code> lists 4 commits, and Git deletes <code>fix</code>; the commit <i>F1</i> stays in the log.',
          '<code>main</code> lists 4 commits, and Git deletes <code>fix</code> together with the commit <i>F1</i>.'
        ],
        ans: 3,
        sol: [
          'Both branches have a new commit, so the merge cannot be a fast-forward. It stops on a conflict, and then the commit concludes it.',
          'The log lists <i>Start</i>, <i>F1</i>, <i>M1</i> and the merge commit: 4 commits.',
          'After the merge commit, the commit <i>F1</i> is in <code>main</code>, so <code>git branch -d fix</code> is allowed.',
          'Deleting the name leaves <i>F1</i> in the log.'
        ],
        end: 'main lists 4 commits, Git deletes fix, and the commit F1 stays in the log.',
        trap: 'Option A believes a resolved conflict leaves the branch unmerged. Option B forgets the merge commit. Option C refuses a branch whose commits are merged. Option E believes the commit is deleted with the name.'
      },
      {
        topics: T,
        stem: '<p>A repository has one commit, <i>Start</i>. Then these things happen in order. Both new branches are made on <code>main</code> while it still points to <i>Start</i>.</p>' +
          code('git switch -c a\n(commit "A1", file a2.txt)\ngit switch main\ngit switch -c b\n(commit "B1", file b2.txt)\ngit switch main\ngit merge a\ngit merge b') +
          '<p class="ask">Which statement describes the result?</p>',
        opts: [
          'Both merges print <code>Fast-forward</code>, and the log lists 3 commits.',
          'The first merge prints <code>Fast-forward</code>. The second makes a merge commit, and the log lists 4 commits.',
          'The first merge makes a merge commit. The second prints <code>Fast-forward</code>.',
          'The first merge prints <code>Fast-forward</code>. The second stops on a conflict, because both branches began at <i>Start</i>.',
          'Both merges make merge commits, and the log lists 5 commits.'
        ],
        ans: 1,
        sol: [
          'At the first merge, <code>main</code> still points to <i>Start</i>, and <code>a</code> is ahead of it. Git moves the label: a fast-forward.',
          'Now <code>main</code> points to <i>A1</i>, which <code>b</code> lacks, and <code>b</code> has <i>B1</i>, which <code>main</code> lacks.',
          'The second merge cannot move a label, so Git makes a merge commit. The files are different, so there is no conflict.',
          'The log lists <i>Start</i>, <i>A1</i>, <i>B1</i> and the merge commit: 4 commits.'
        ],
        end: 'The first merge prints Fast-forward, the second makes a merge commit, and the log lists 4 commits.',
        trap: 'Option A forgets that <code>main</code> moved after the first merge. Option C swaps the two merges. Option D believes that sharing a starting commit causes a conflict, but a conflict needs the same lines. Option E makes the first merge a merge commit and counts a commit too many.'
      }
    ]
  });
})();
