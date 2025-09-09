import {Component} from 'react'
import {AiOutlineShoppingCart} from 'react-icons/ai'
import './index.css'

class MenuPage extends Component {
  state = {
    menuData: [],
    itemsData: [],
    cartItems: {},
    selectedCategoryId: null,
    isLoading: true,
  }

  componentDidMount() {
    this.getMenuData()
  }

  getMenuData = async () => {
    try {
      const response = await fetch(
        'https://apis2.ccbp.in/restaurant-app/restaurant-menu-list-details',
      )

      if (response.ok) {
        const data = await response.json()
        console.log('API Data:', data)

        const menuList = data[0].table_menu_list || []

        const updatedData = menuList.map(each => ({
          menuCategory: each.menu_category,
          menuCategoryId: each.menu_category_id,
          categoryDishes: each.category_dishes,
        }))

        const firstCategory = updatedData[0]

        this.setState({
          menuData: updatedData,
          selectedCategoryId: firstCategory?.menuCategoryId || null,
          itemsData: firstCategory?.categoryDishes || [],
          isLoading: false,
        })
      } else {
        console.error('Fetch failed')
        this.setState({isLoading: false})
      }
    } catch (error) {
      console.error('Error fetching menu data:', error)
      this.setState({isLoading: false})
    }
  }

  onClickTab = menuCategoryId => {
    const {menuData} = this.state
    const selectedCategory = menuData.find(
      category => category.menuCategoryId === menuCategoryId,
    )

    if (selectedCategory) {
      this.setState({
        selectedCategoryId: menuCategoryId,
        itemsData: selectedCategory.categoryDishes,
      })
    }
  }

  increaseQuantity = dishId => {
    this.setState(prevState => {
      const prevCount = prevState.cartItems[dishId] || 0
      return {
        cartItems: {
          ...prevState.cartItems,
          [dishId]: prevCount + 1,
        },
      }
    })
  }

  decreaseQuantity = dishId => {
    this.setState(prevState => {
      const prevCount = prevState.cartItems[dishId] || 0
      if (prevCount <= 0) return null
      return {
        cartItems: {
          ...prevState.cartItems,
          [dishId]: prevCount - 1,
        },
      }
    })
  }

  getTotalItemsInCart = () => {
    const {cartItems} = this.state
    return Object.values(cartItems).reduce((total, count) => total + count, 0)
  }

  render() {
    const {
      menuData,
      itemsData,
      selectedCategoryId,
      cartItems,
      isLoading,
    } = this.state

    if (isLoading) {
      return <p>Loading...</p>
    }

    return (
      <div className="menu-container">
        {/* Header */}
        <div className="header">
          <h1>UNI Resto Cafe</h1>
          <div className="cart-icon">
            <p>My Orders</p>
            <p>
              <AiOutlineShoppingCart /> <sup>{this.getTotalItemsInCart()}</sup>
            </p>
          </div>
        </div>

        {/* Dynamic Category Tabs */}
        <div className="tabs-container">
          {menuData.map(item => (
            <button
              key={item.menuCategoryId}
              type="button"
              className={`tab-btn ${
                item.menuCategoryId === selectedCategoryId ? 'active' : ''
              }`}
              onClick={() => this.onClickTab(item.menuCategoryId)}
            >
              {item.menuCategory}
            </button>
          ))}
        </div>

        {/* Dishes for Active Category */}
        <ul className="dish-list">
          {itemsData.map(dish => {
            const quantity = cartItems[dish.dish_id] || 0
            const hasAddons =
              Array.isArray(dish.addonCat) && dish.addonCat.length > 0
            const isAvailable = dish.dish_Availability

            return (
              <li key={dish.dish_id} className="dish-item">
                <div className="dish-details">
                  <h3>{dish.dish_name}</h3>
                  <p>{`${dish.dish_currency} ${dish.dish_price}`}</p>
                  <p>{dish.dish_description}</p>

                  {/* Customizations */}
                  {hasAddons && (
                    <p className="customization-text">
                      Customizations available
                    </p>
                  )}

                  {/* Quantity or Availability */}
                  {isAvailable ? (
                    <div className="quantity-controls">
                      <button
                        type="button"
                        onClick={() => this.decreaseQuantity(dish.dish_id)}
                      >
                        -
                      </button>
                      <p>{quantity}</p>
                      <button
                        type="button"
                        onClick={() => this.increaseQuantity(dish.dish_id)}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <p className="not-available">Not available</p>
                  )}
                </div>

                {/* Dish Image */}
                <p className="calories">{`${dish.dish_calories} calories`}</p>
                <img
                  src={dish.dish_image}
                  alt={dish.dish_name}
                  className="dish-image"
                />
              </li>
            )
          })}
        </ul>
      </div>
    )
  }
}

export default MenuPage
