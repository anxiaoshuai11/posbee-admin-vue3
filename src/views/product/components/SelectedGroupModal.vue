<template>
    <Modal
        v-model="visible"
        title="选择分组"
        size="lg"
        confirmText="下一步"
        @confirm="$emit('confirm', routerPathFun())"
        @cancel="visible = false"
    >
        <b-row style="height: 200px;" class="d-flex align-items-center justify-content-center">
            <b-col lg="3" md="3" sm="12">
                <v-select
                    v-model="pathForm.firstGroup"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="menuName"
                    :options="firstOptions"
                    :clearable="false"
                    placeholder="一级分组"
                    disabled
                />
            </b-col>
            <b-col lg="3" md="3" sm="12">
                <v-select
                    v-model="pathForm.secondGroup"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="name"
                    :options="secondaryOptions"
                    placeholder="二级分组"
                    @input="secondaryChangeFun"
                />
            </b-col>
            <b-col lg="3" md="3" sm="12">
                <v-select
                    v-model="pathForm.thirdGroup"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="menuName"
                    :options="thirdOptions"
                    placeholder="三级分组"
                />
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {mapState} from 'vuex'
    import {menu_list_next} from '@/api/modules/product'

    export default {
        data() {
            return {
                visible: false,
                pathForm: {
                    firstGroup: null,
                    secondGroup: null,
                    thirdGroup: null
                },
                firstOptions: [],
                secondaryOptions: [],
                thirdOptions: []
            }
        },
        computed: {
            ...mapState('recommend', ['curFirstGroup']),
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    Object.assign(this.$data, this.$options.data())
                    return
                }
                //一级菜单
                this.pathForm.firstGroup = this.curFirstGroup
                menu_list_next(this.curFirstGroup.menuId).then(res => {
                    this.secondaryOptions = res || []
                })
            }
        },
        methods: {
            routerPathFun() {
                const {pathForm} = this
                let path = []
                for (let key in pathForm) {
                    if (pathForm[key]) {
                        path.push(pathForm[key])
                    }
                }
                return path.map(item => {
                    if (item.hasOwnProperty('id')) {
                        item.menuId = item.id
                    }
                    return item
                })
            },
            secondaryChangeFun(val) {
                if(val?.menuId){
                    menu_list_next(val.menuId).then(res => {
                        this.thirdOptions = res || []
                    })
                }
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
