<template>
    <div class="d-flex align-items-center">
        <div>
            <img class="moveImg" v-if="index === 0" src="../../assets/image/common/icon-disable-move-top.svg" alt="" />
            <img class="moveImg" v-else @click="moveTopFun(index)" src="../../assets/image/common/icon-move-top.svg" alt="" />
        </div>
        <div class="ml-20">
            <img class="moveImg" v-if="index === value.length - 1" src="../../assets/image/common/icon-disable-move-bottom.svg" alt="" />
            <img class="moveImg" v-else @click="moveBottomFun(index)" src="../../assets/image/common/icon-move-bottom.svg" alt="" />
        </div>
    </div>
</template>

<script>
//使用箭头移动排序
export default {
    props: {
        // defaultList: {
        //   type: Array,
        //   default: () => []
        // },
        index: {
            type: [Number, String],
            default: ''
        },
        value: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            sortList: []
        };
    },
    watch: {
        value: {
            handler(newVal) {
                this.sortList = newVal;
            },
            immediate: true
        }
    },
    methods: {
        moveTopFun(index) {
            let curTag = this.sortList[index];
            let preTag = this.sortList[index - 1];
            this.sortList = this.sortList.map((item, i) => {
                if (index - 1 === i) {
                    item = curTag;
                }
                if (index === i) {
                    item = preTag;
                }
                return item;
            });
            this.$emit('input', this.sortList);
            this.$emit('change', this.sortList);
        },
        moveBottomFun(index) {
            let curTag = this.sortList[index];
            let nextTag = this.sortList[index + 1];
            this.sortList = this.sortList.map((item, i) => {
                if (index === i) {
                    item = nextTag;
                }
                if (index + 1 === i) {
                    item = curTag;
                }
                return item;
            });
            this.$emit('input', this.sortList);
            this.$emit('change', this.sortList);
        }
    }
};
</script>

<style lang="scss" scoped>
.moveImg {
    width: 0.78rem;
    height: 0.78rem;
    margin: 0;
    cursor: pointer;
    &:hover {
        transform: scale(1.3);
    }
}
</style>
