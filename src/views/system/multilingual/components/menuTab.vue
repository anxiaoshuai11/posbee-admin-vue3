<template>
    <div>
        <b-form class="px-40 pt-40">
            <b-row>
                <b-col cols="12" lg="3" md="4">
                    <!--餐品名称-->
                    <b-form-group label="餐品名称" label-for="input-default">
                        <b-form-input v-model="form.keyword" placeholder="餐品名称" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" lg="3" md="4">
                    <!--菜单-->
                    <b-form-group label="菜单" label-for="input-default">
                        <v-select v-model="form.status" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="menuOptions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" lg="3" md="4" class="d-flex align-items-center">
                    <!--查询-->
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="queryList">
                        {{ $t('query') }}
                    </b-button>
                    <!--重置-->
                    <b-button class="resetBtn w-94 cancel-btn ml-20" @click="resetForm" variant="outline-primary">
                        {{ $t('reset') }}
                    </b-button>
                </b-col>
            </b-row>
        </b-form>

        <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3"></Tab>

        <!-- 菜单  列表样式1-->
        <MenuTableList v-show="activeIndex === 0 ||  activeIndex === 2 || activeIndex === 3 || activeIndex === 4"></MenuTableList>
        <!-- 菜单分组 -->
        <Group v-show="activeIndex === 1"></Group>
        <!-- 口味加料库 -->
        <Group v-show="activeIndex === 5"></Group>
    </div>
</template>

<script>
import MenuTableList from "./tableStyle01.vue"
import Group from "./tableStyle02.vue"
export default {
    components: {
        MenuTableList,
        Group
    },
    data() {
        return {
            form: {

            },
            menuOptions: [

            ],
            tabArr: [
                { text: '菜单' },
                { text: '菜单分组' },
                { text: '餐品名称' },
                { text: '餐品描述' },
                { text: '餐品规格' },
                { text: '口味加料库' },
            ],
            activeIndex: 0
        };
    },
    methods:{
        queryList(){},
        resetForm(){},
    }
}
</script>