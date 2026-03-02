export const merchantLoginType = {
    methods: {
        // 仅保留全平台登录权限（loginType = 2）的组织及门店
        filterLoginTypeOrganizations(organizationList = []) {
            return (organizationList || [])
                .map((org) => {
                    const orgLoginType = Number(org?.loginType);
                    const merchantList = (org?.merchantList || []).filter((mer) => {
                        const loginType = Number(mer?.loginType ?? orgLoginType);
                        return loginType === 2;
                    });
                    return { ...org, merchantList };
                })
                .filter((org) => (org.merchantList || []).length > 0);
        }
    }
};
