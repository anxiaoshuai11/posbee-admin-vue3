<template>
    <div>
        <!-- search from -->
        <b-form class="px-40 pt-40">
            <b-row>
                <!--菜单名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 0 || meunTabIndex === 2">
                    <b-form-group label="菜单名称">
                        <b-form-input v-model="form.name" />
                    </b-form-group>
                </b-col>
                <!--菜单分组名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 1">
                    <b-form-group label="菜单分组名称">
                        <b-form-input v-model="form.keyword" />
                    </b-form-group>
                </b-col>
                <!--餐品名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 2 || meunTabIndex === 3 || meunTabIndex === 4">
                    <b-form-group label="餐品名称">
                        <b-form-input v-model="form.keyword" />
                    </b-form-group>
                </b-col>
                <!--餐品描述-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 3">
                    <b-form-group label="餐品描述">
                        <b-form-input v-model="form.keyword" />
                    </b-form-group>
                </b-col>
                <!--规格名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 4">
                    <b-form-group label="规格名称">
                        <b-form-input v-model="form.keyword" />
                    </b-form-group>
                </b-col>
                <!--口味加料库-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 5">
                    <b-form-group label="口味加料库名称">
                        <b-form-input v-model="form.keyword" />
                    </b-form-group>
                </b-col>

                <b-col cols="12" lg="3" md="4" class="d-flex align-items-center mt-1">
                    <!--查询-->
                    <b-button variant="primary" class="w-94" @click="queryList">
                        {{ $t('query') }}
                    </b-button>
                    <!--重置-->
                    <b-button class="resetBtn w-94 cancel-btn ml-20" @click="resetForm" variant="outline-primary">
                        {{ $t('reset') }}
                    </b-button>
                </b-col>
            </b-row>
        </b-form>

        <Tab :tabArr.sync="tabArr" :activeIndex.sync="meunTabIndex" class="mt-3"></Tab>

        <!-- 菜单-->
        <MenuTableList v-show="meunTabIndex === 0"></MenuTableList>
        <MealTableList v-show="meunTabIndex === 2"></MealTableList>



        <!-- 菜单分组  口味加料库-->
        <Group v-show="meunTabIndex === 1 || meunTabIndex === 5"></Group>
    </div>
</template>

<script>
import MenuTableList from "./TableStyle01.vue"
import Group from "./TableStyle02.vue"
import MealTableList from './MealTab.vue'
export default {
    components: {
        MenuTableList,
        MealTableList,
        Group
    },
    data() {
        return {
            form: {},
            tabArr: [
                { text: '菜单' },
                { text: '菜单分组' },
                { text: '餐品名称' },
                { text: '餐品描述' },
                { text: '餐品规格' },
                { text: '口味加料库' },
            ],
            meunTabIndex: 0,
        
        };
    },
    methods: {
        queryList() { },
        resetForm() { },

     
  
    }
}
</script>