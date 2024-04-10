<template>
    <Modal
        v-model="visible"
        :title="modalTitle"
        size="lg"
        :confirm-text="$t('confirmBtn')"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <div>
            <b-input-group class="input-group-merge px-20 pb-20">
                <b-input-group-prepend is-text class="cursor-pointer">
                    <feather-icon icon="SearchIcon" style="color: #d9d9d9" />
                </b-input-group-prepend>
                <b-form-input trim v-model="keyword" :placeholder="$t('placeholder.inputMealName')" />
            </b-input-group>
        </div>
        <div class="meal_container d-flex">
            <div class="meal_container_left">
                <div>全部分类</div>
            </div>
            <div class="meal_container_right"></div>
        </div>
    </Modal>
</template>
<script>
import draggable from 'vuedraggable'
import { mapState } from 'vuex'
import { meal_all } from '@/api/modules/product'

export default {
    name: 'RelevanceMealModal',
    components: {
        draggable,
    },
    props: {
        //弹窗标题
        modalTitle: {
            type: String,
            default: '',
        },
        //默认选中的数组
        defaultSelected: {
            type: Array,
            default: () => [],
        },
        //已有的餐品数组
        defaultMealArr: {
            type: Array,
            default: () => [],
        },
        //是否显示排序
        showSort: {
            type: Boolean,
            default: true,
        },
    },
    data() {
        return {
            visible: false,
            keyword: '',
            selectedArr: [],
            mealTable: [],
            selectedTable: [],
            //保存删除的数组
            deleteList: [],
            //当前取消勾选的数组
            delData: [],
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    watch: {
        visible(newVal) {
            if (newVal) {
            } else {
                this.deleteList = []
                this.delData = []
                this.selectedArr = []
                for (let key in this.$data) {
                    if (key !== 'visible') {
                        this[key] = this.$options.data()[key]
                    }
                }
            }
        },
    },
}
</script>
<style scoped lang="scss">
.meal_container {
    &_left {
    }
}
</style>
