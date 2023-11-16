# 放弃本地修改
drop:
	git add .; git stash; git stash drop
# 获取分支方式，前面不能有空客
fetch:
	@echo "重置本地分支......";
	@git checkout .;
	@git clean -fd;
	@git fetch --all;
	@export currBranch="`git branch | grep ^\* | cut -d ' ' -f2`" && \
		echo "当前分支:\033[0;31morigin/$$currBranch\033[0m" && \
		git reset --hard origin/$$currBranch; \
		git clean -fd;
	@echo "重置分支完成......";
clean:
	@echo "清理本地开发分支......";
	@export currBranch="`git name-rev --name-only HEAD`" && \
		echo "当前分支:\033[0;31m$$currBranch\033[0m" && \
		export branchList="`git branch | grep -Eo ' .+'`"; \
		for branchItem in $$branchList; \
		do \
			if [ "$$currBranch" != "$$branchItem" ];then \
				export isBakBranch=1; \
				export cutBakName="`echo "$$branchItem" | grep "_bak"`"; \
				if [ "$$branchItem" = "$$cutBakName" ]; then \
					export isBakBranch=0; \
				fi; \
				if [ $$isBakBranch -eq 0 ]; then \
					continue; \
				fi; \
				export remoteHave="`git ls-remote --heads origin $$branchItem | wc -l`"; \
				if [ $$remoteHave -lt 1 ]; then \
					read -p "分支:$$branchItem是否删除?  |" canDel; \
					if [ "$$canDel" = "y" ]; then \
						git branch -D $$branchItem;\
					fi; \
				fi; \
			fi; \
		done \
		;
# Dev环境
dev:
	@echo "当前对应环境名称: dev";
	- git branch -D dev;
	git fetch;
	@export branch="`git branch | grep ^\* | cut -d ' ' -f2`" && \
		export masterBranch="main" && \
		echo "当前分支: $$branch" && \
		git checkout dev && \
		git pull --rebase && \
		git merge origin/$$masterBranch && \
		echo "merge: \033[0;31morigin/$$masterBranch\033[0m" && \
		git merge $$branch && \
		echo "merge: \033[0;31m$$branch\033[0m" && \
		git push && \
		git checkout $$branch;
# Test环境
test:
	@echo "当前对应环境名称: test";
	- git branch -D test;
	git fetch;
	@export branch="`git branch | grep ^\* | cut -d ' ' -f2`" && \
		export masterBranch="main" && \
		echo "当前分支: $$branch" && \
		git checkout test && \
		git pull --rebase && \
		git merge origin/$$masterBranch && \
		echo "merge: \033[0;31morigin/$$masterBranch\033[0m" && \
		git merge $$branch && \
		echo "merge: \033[0;31m$$branch\033[0m" && \
		git push && \
		git checkout $$branch;
# 预发环境
pre:
	- git branch -D pre;
	git fetch;
	@export branch="`git branch | grep ^\* | cut -d ' ' -f2`" && \
		export masterBranch="main" && \
		echo "当前分支: $$branch" && \
		git checkout pre && \
		git pull --rebase && \
		git merge origin/$$masterBranch && \
		echo "merge: \033[0;31morigin/$$masterBranch\033[0m" && \
		git merge $$branch && \
		echo "merge: \033[0;31m$$branch\033[0m" && \
		git push && \
		git checkout $$branch;

# 快速rebase同步最新主分支代码，遇到git push推送远端分支时报错(failed to push some refs to)，请执行 git pull --rebase origin $$branch
rebase:
	@export branch="`git branch | grep ^\* | cut -d ' ' -f2`" && \
		export masterBranch="main" && \
		git checkout $$masterBranch && \
		git pull --rebase && \
		git checkout $$branch && \
		git rebase $$masterBranch;
#生成合并提交时处理
mr:
	@export branch="`git branch | grep ^\* | cut -d ' ' -f2`" && \
		export masterBranch="main" && \
		echo "当前分支:$$branch" && \
		echo "说明:${memo}" && \
		echo "fetch 分支中......" && \
		git fetch -p --quiet && \
		echo "fetch 分支成功" && \
		git checkout $$masterBranch && \
		git pull origin $$masterBranch --rebase && \
		git checkout $$branch && \
		export precommitid=`git merge-base $$masterBranch $$branch`; \
		if [ "$$precommitid" == "" ]; then \
			@echo "\033[0;31m未找到与$$masterBranch分支的共同点\033[0m"; \
			exit 0; \
		fi; \
		export revcommitid=`git rev-parse HEAD` && \
		export prmemo="${memo}" && \
		echo "[$$branch] 目标分支: $$masterBranch" && \
		echo "公共commit:$$precommitid" && \
		echo "最后commit:$$revcommitid"; bash ./makefetch.sh $$branch $$masterBranch $$precommitid $$revcommitid ${memo};
