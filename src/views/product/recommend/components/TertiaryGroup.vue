<template>
  <draggable
    v-model="tertiaryGroup"
    class="d-flex flex-wrap pl-40 pr-20"
    style="border-bottom: 1px solid #E6E6E6"
    group="tertiaryGroup"
    animation="300"
    dragClass="dragClass"
    ghostClass="ghostClass"
    chosenClass="chosenClass"
    filter=".disableDrag"
    @start=""
    @end=""
    :move="dragMoveFun"
  >
    <div
      :class="setTertiaryItemFun(item)"
      class="tertiary-group px-16 cursor-pointer mr-12 mb-20 user-select-none"
      @click.stop="clickTertiaryGroupFun(item)"
      v-for="(item, index) in tertiaryGroup" :key="index">
      <feather-icon class="canDragon mr-8" icon="ListIcon" size="20" v-if="item.id"/>
      <span>{{item.text}}</span>
      <SubDropdown v-if="item.id"></SubDropdown>
    </div>
  </draggable>
</template>

<script>
  import draggable from 'vuedraggable'
  import SubDropdown from './SubDropdown'
  export default {
    components: {
      draggable,
      SubDropdown
    },
    data() {
      return {
        //三级菜单
        tertiaryGroup: [
          {id: 0,text: '全部子分组', active: true},
          {id: 1,text: '全部子分组0', active: false},
          {id: 2,text: '全部子分组2', active: false},
          {id: 3,text: '全部子分组4', active: false},
          {id: 4,text: '全部子分组5', active: false},
          {id: 5,text: '全部子分组6', active: false},
          {id: 6,text: '全部子分组7', active: false},
        ]
      }
    },
    methods: {
      clickTertiaryGroupFun(item) {
        this.tertiaryGroup = this.tertiaryGroup.map(obj => {
          obj.active = item.id === obj.id
          return obj
        })
      },
      dragMoveFun(e) {
        //relatedContext: 将停靠的对象,设置为false表示不允许停靠和拖拽
        return e.relatedContext.element.id !== 0
      },
      setTertiaryItemFun(item) {
        let classArr = []
        if(item.id === 0) {
          classArr.push('disableDrag')
        }
        if(item.active) {
          classArr.push('tertiary-group-active')
        }
        return classArr
      },
      onStart() {

      },
      onEnd(val, item) {

      },
    }
  }

</script>

<style lang="scss" scoped>
  .tertiary-group{
    width: fit-content;
    height: 38px;
    display: flex;
    align-items: center;
  }
  .tertiary-group-active{
    background-color: #F3F2FF;
    span{
      color: #695AFF;
    }
  }
</style>
