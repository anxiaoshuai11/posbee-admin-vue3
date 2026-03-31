<template>
    <section>
        <h2 class="title">Online</h2>
        <div class="menu w-100 d-flex justify-content-between align-items-center" v-for="(item, index) in menuList" :key="index" @click="clickItemFun(item)">
            <div>
                <h2 class="title">{{ item.label }}</h2>
                <span class="remark">{{ item.remark }}</span>
            </div>
            <div>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" class="iconfill">
                    <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M9.2997 18.2423C9.69931 18.5859 10.3472 18.5859 10.7468 18.2423L16.7003 13.1223C17.0999 12.7786 17.0999 12.2214 16.7003 11.8777L10.7468 6.75775C10.3472 6.41408 9.69931 6.41408 9.2997 6.75775C8.9001 7.10141 8.9001 7.65859 9.2997 8.00225L14.5296 12.5L9.2997 16.9977C8.9001 17.3414 8.9001 17.8986 9.2997 18.2423Z"
                    />
                </svg>
            </div>
        </div>
    </section>
</template>

<script>
export default {
    data() {
        return {
            menuList: [
                {
                    id: 1,
                    label: '线上点餐设置',
                    remark: '门店开设与信息设置',
                    path: '/order-base-setting'
                },
                {
                    id: 2,
                    label: '网站管理',
                    remark: '管理门店数据及集合信息',
                    path: '/online/website'
                }
            ]
        };
    },
    methods: {
        clickItemFun(item) {
            this.$router.push({
                path: item.path
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.title {
    font-weight: bold;
    font-size: 24px;
}
.menu {
    margin-top: 22px;
    padding: 20px 40px;
    background: #fff;

    &:hover {
        cursor: pointer;

        .title,
        .remark {
            color: #695aff;
        }
    }

    .title {
        font-weight: 700;
        font-size: 18px;
        margin-bottom: 12px;
    }

    .remark {
        color: #999999;
        font-weight: 400;
        font-size: 16px;
    }
}
</style>
