<template>
    <div>
        <MealTitle :item="flavorData"></MealTitle>
        <div class="card" :style="`margin-bottom: ${marginBtm}`">
            <Checked v-if="type === 'check'" :key="type + flavorData.id + flavorData.repertoryType" :optionList="optionList" :maxNum="maxNum" :optionName="flavorData.name" @change="checkboxChange" />
            <FlavorSelect
                ref="FlavorSelect"
                v-if="type === 'select'"
                :key="type + flavorData.id + flavorData.repertoryType"
                :selectId="flavorData.id"
                :optionList="optionList"
                :maxNum="maxNum"
                :optionName="flavorData.name"
                @change="checkboxChange"
                @setBottom="setBottom"
            />
            <NumBox v-if="type === 'numberbox'" :key="type + flavorData.id + flavorData.repertoryType" :list="optionList" :maxNum="flavorData.maxNum" :minNum="flavorData.minNum" @change="numChange" />
        </div>
    </div>
</template>
<script>
import MealTitle from './MealTitle.vue';
import NumBox from './NumBox.vue';
import Checked from './Checked.vue';
import FlavorSelect from './FlavorSelect.vue';

export default {
    name: 'FlavorItem',
    components: { NumBox, MealTitle, Checked, FlavorSelect },
    props: {
        flavorData: {
            type: Object,
            default: () => ({})
        }
    },
    computed: {
        optionList() {
            return this.flavorData.optionList;
        },
        maxNum() {
            return this.flavorData.maxNum ?? Infinity;
        },
        type() {
            return this.flavorData.type;
        }
    },
    data() {
        return {
            marginBtm: '32px'
        };
    },
    methods: {
        checkboxChange(e) {
            const filterLIst = e.filter((item) => item);
            const newDataList = this.optionList.map((item) => {
                if (filterLIst.includes(item.id)) {
                    item.quantity = 1;
                } else {
                    item.quantity = 0;
                }
                item.modifierId = item.id;
                return item;
            });
            if (this.maxNum == 1 && this.$refs.FlavorSelect) {
                this.$refs.FlavorSelect.onClick();
            }
            this.$emit('change', newDataList);
        },
        numChange(e) {
            this.$emit('change', e);
        },
        setBottom(val) {
            this.marginBtm = val;
        }
    }
};
</script>
<style scoped lang="scss">
.card {
    width: inherit;
    padding: 15px 0;
    box-sizing: border-box;
    background-color: #ffffff;
    border-radius: 15px;
}
</style>
