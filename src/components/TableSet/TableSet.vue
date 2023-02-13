<template>
  <b-dropdown
    variant="link"
    no-caret
    toggle-class="p-0"
    right
  >
    <template #button-content>
      <feather-icon icon="SettingsIcon"  size="24"/>
    </template>
    <div style="width: 300px">
      <div class="d-flex justify-content-center font-weight-bolder pt-8 pb-8">表头设置</div>
      <!--分割线-->
      <b-dropdown-divider />
      <div class="mt-16 mb-16 pl-2 pr-2">
        <b-input-group>
          <b-form-input v-model="search" placeholder="Search" />
          <b-input-group-append>
            <b-button variant="outline-primary" @click="searchFun">
              <feather-icon icon="SearchIcon" />
            </b-button>
          </b-input-group-append>
        </b-input-group>
      </div>

      <draggable
        v-model="filterColumns"
        group="site"
        animation="300"
        dragClass="dragClass"
        ghostClass="ghostClass"
        chosenClass="chosenClass"
        @start="onStart"
        @end="onEnd">
        <div
          class="item pl-2 pr-2 pt-8 pb-8 d-flex justify-content-between"
          @click="checkedFun(item)"
          v-for="(item, index) in filterColumns"
          :key="index">
          <div class="d-flex align-items-center">
            <feather-icon icon="ListIcon" size="24"/>
            <span class="align-middle ml-50">{{item.label}}</span>
          </div>
          <img v-show="item.active" class="item-checked" src="../../assets/image/wait-pre/icon-checked.svg" alt="">
        </div>
      </draggable>
    </div>
  </b-dropdown>
</template>

<script>
  import draggable from 'vuedraggable'
  export default {
    components: {
      draggable
    },
    props: {
      defaultColumns: {
        type: Array,
        default: () => {}
      }
    },
    data() {
      return{
        //去除'操作'列表之后的数组
        columnsArr: [],
        filterColumns: [],
        search: '',
        isDrag: false
      }
    },
    computed: {
      actions() {
        return this.defaultColumns.some(item => item.key === 'actions')
      }
    },
    watch: {
      defaultColumns: {
        handler(newVal) {
          let arr = newVal.filter(item => item.key !== 'actions')
          this.filterColumns = JSON.parse(JSON.stringify(arr))
          this.columnsArr = JSON.parse(JSON.stringify(arr))
        },
        immediate: true
      }
    },
    methods: {
      searchFun() {
        if(!this.search.trim()) {
          this.filterColumns = [...this.columnsArr]
          return
        }
        this.filterColumns = this.columnsArr.filter(item => item.label.includes(this.search))
      },
      checkedFun(row) {
        this.columnsArr = this.columnsArr.map(item => {
          if(row.key === item.key) {
            item.active = !item.active
          }
          return item
        })
        this.filterColumns = this.filterColumns.map(item => {
          if(row.key === item.key) {
            item.active = !item.active
          }
          return item
        })

        let arr = this.columnsArr.filter(item => item.active)
        //判断原来传进来的数组中是否含有actions
        if(this.actions) {
          arr.push({
            key: 'actions',
            label: '操作'
          })
        }
        this.$emit('change', arr)
      },
      onStart() {

      },
      onEnd(val) {
        let temp = this.columnsArr[val.oldIndex]
        let arr = this.columnsArr.filter((item, index) => index !== val.oldIndex)
        arr.splice(val.newIndex, 0, temp)
        this.columnsArr = arr
        this.$emit('change', arr)
      }
    }
  }

</script>

<style lang="scss" scoped>
  .item{
    width: 100%;
    &:hover{
      background-color: #f0ebfc;
    }
    &-checked{
      width: 1.71rem;
      height: 1.71rem;
    }
  }
</style>
