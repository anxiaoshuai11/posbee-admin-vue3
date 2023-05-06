<template>
    <Modal v-model="tipModal" title="编辑小费" @confirm="confirm" @cancel="cancel">
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-table class="border-e6e6e6 w-560 mt-2 tipTable" :items="tipTable" responsive="lg"
                    :fields="tipTableColumns" show-empty primary-key="id" no-sort-reset hover
                    :empty-text="$t('tableNoData')">
                    <template #cell(options)="{ item, index }">
                        <div v-if="index === 3 || index === 4">{{ item.options }}</div>
                        <b-form-input v-else v-model="item.options"></b-form-input>
                    </template>
                    <template #cell(a)="{ item }">
                        <b-form-checkbox :checked="item.a" @click.native.stop />
                    </template>
                    <template #cell(b)="{ item }">
                        <b-form-checkbox :checked="item.b" @click.native.stop />
                    </template>
                    <template #cell(c)="{ item }">
                        <b-form-checkbox :checked="item.c" @click.native.stop />
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <div class="mt-12 tipTable">
            <div class="d-flex mt-28">
                <div class="mr-2 font-weight-bolder font-medium-2">小费计算方式</div>
                <b-form-radio v-for="item in modeOptions" v-model="selectMode" class="mr-20" :value="item.value"
                    :key="item.value">
                    {{ item.text }}
                </b-form-radio>
            </div>
        </div>
    </Modal>
</template>
<script>
export default {
    props:{
        tipModal:{
            type:Boolean,
            default:false
        }
    },
    watch: {
        tipModal: {
            handler(newVal) {
                this.tipModal = newVal
            },
            immediate: true,
        },
    },
    data() {
        this.tipTableColumns = [
            { key: 'options', label: '小费选项' },
            { key: 'a', label: '堂食' },
            { key: 'b', label: '自提/车道自提' },
            { key: 'c', label: '外卖' },
        ]
        return {
            tipTable: [
                { options: "18%", a: "", b: "", c: "" },
                { options: "28%", a: "", b: "", c: "" },
                { options: "25%", a: "", b: "", c: "" },
                { options: "无小费", a: "", b: "", c: "" },
                { options: "自定义小费", a: "", b: "", c: "" },
            ],
            modeOptions: [
                { text: "按税前金额计算", value: 1 },
                { text: "按税后金额计算", value: 2 }
            ],
            selectMode: 1
        };
    },
    methods:{
        confirm(){
            this.$emit('confirm');
        },
        cancel(){
            this.$emit('cancel')
        }
    }
}


</script>

<style lang="scss" scoped>
.tipTable {
    margin: 0 120px;
}
</style>